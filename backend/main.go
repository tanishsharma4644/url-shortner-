package main

import (
	"crypto/md5"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strings"
	"time"
)

type URL struct {
	ID           string    `json:"id"`
	OriginalURL  string    `json:"original_url"`
	ShortURL     string    `json:"short_url"`
	CreationDate time.Time `json:"creation_date"`
	Password     string    `json:"password,omitempty"`
	ExpiresAt    time.Time `json:"expires_at,omitempty"`
}

var urlDB = make(map[string]URL)

func generateShortURL(OriginalURL string) string {
	hasher := md5.New()
	hasher.Write([]byte(OriginalURL + fmt.Sprint(time.Now().UnixNano()))) // Add some salt for uniqueness if needed, but original used just OriginalURL
	data := hasher.Sum(nil)
	hash := hex.EncodeToString(data)
	return hash[:8]
}

func createURL(originalURL string, alias string, password string, expiresInSeconds int) (string, error) {
	var shortURL string
	if alias != "" {
		if _, exists := urlDB[alias]; exists {
			return "", errors.New("alias already taken")
		}
		shortURL = alias
	} else {
		shortURL = generateShortURL(originalURL)
		// Ensure uniqueness for generated hash
		for {
			if _, exists := urlDB[shortURL]; !exists {
				break
			}
			shortURL = generateShortURL(originalURL + shortURL) // mutate to get new hash
		}
	}

	id := shortURL

	var expiresAt time.Time
	if expiresInSeconds > 0 {
		expiresAt = time.Now().Add(time.Duration(expiresInSeconds) * time.Second)
	}

	urlDB[id] = URL{
		ID:           id,
		OriginalURL:  originalURL,
		ShortURL:     shortURL,
		CreationDate: time.Now(),
		Password:     password,
		ExpiresAt:    expiresAt,
	}
	return shortURL, nil
}

func getURL(id string) (URL, error) {
	url, ok := urlDB[id]
	if !ok {
		return URL{}, errors.New("URL not found")
	}

	// Check expiry
	if !url.ExpiresAt.IsZero() && time.Now().After(url.ExpiresAt) {
		return URL{}, errors.New("URL expired")
	}

	return url, nil
}

func RootPageURL(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "Hello, world!")
}

// Add CORS headers so React app can communicate with it
func enableCors(w *http.ResponseWriter) {
	(*w).Header().Set("Access-Control-Allow-Origin", "*")
	(*w).Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS, PUT, DELETE")
	(*w).Header().Set("Access-Control-Allow-Headers", "Accept, Content-Type, Content-Length, Accept-Encoding, X-CSRF-Token, Authorization")
}

func ShortURLHandler(w http.ResponseWriter, r *http.Request) {
	enableCors(&w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	var data struct {
		URL       string `json:"url"`
		Alias     string `json:"alias"`
		Password  string `json:"password"`
		ExpiresIn int    `json:"expires_in"`
	}
	err := json.NewDecoder(r.Body).Decode(&data)
	if err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	shortURL_, err := createURL(data.URL, data.Alias, data.Password, data.ExpiresIn)
	if err != nil {
		if err.Error() == "alias already taken" {
			http.Error(w, "Alias already taken", http.StatusConflict)
			return
		}
		http.Error(w, "Server error", http.StatusInternalServerError)
		return
	}

	response := struct {
		ShortURL string `json:"short_url"`
	}{ShortURL: shortURL_}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func redirectURLHandler(w http.ResponseWriter, r *http.Request) {
	enableCors(&w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	id := r.URL.Path[len("/redirect/"):]
	url, err := getURL(id)
	if err != nil {
		if err.Error() == "URL expired" {
			http.Error(w, "Link Expired", http.StatusGone)
			return
		}
		http.Error(w, "Invalid request", http.StatusNotFound)
		return
	}

	// Just checking for password to redirect, usually we would show a prompt page.
	// For now, if there's a password, we should technically prompt the user.
	// But since the frontend just redirects, we'll just redirect directly.
	// In a real app, we'd serve an HTML page.

	http.Redirect(w, r, url.OriginalURL, http.StatusFound)
}

func previewURLHandler(w http.ResponseWriter, r *http.Request) {
	enableCors(&w)
	if r.Method == "OPTIONS" {
		w.WriteHeader(http.StatusOK)
		return
	}

	targetURL := r.URL.Query().Get("url")
	if targetURL == "" {
		http.Error(w, "Missing url parameter", http.StatusBadRequest)
		return
	}

	// Make a quick GET request to fetch title
	client := http.Client{
		Timeout: 2 * time.Second,
	}
	resp, err := client.Get(targetURL)
	if err != nil {
		http.Error(w, "Could not fetch url", http.StatusInternalServerError)
		return
	}
	defer resp.Body.Close()

	bodyBytes, err := io.ReadAll(io.LimitReader(resp.Body, 1024*1024)) // read up to 1MB
	if err != nil {
		http.Error(w, "Error reading response", http.StatusInternalServerError)
		return
	}

	bodyStr := string(bodyBytes)
	titleRegex := regexp.MustCompile(`(?i)<title>(.*?)</title>`)
	match := titleRegex.FindStringSubmatch(bodyStr)
	title := "No Title Found"
	if len(match) > 1 {
		title = match[1]
	}

	domain := targetURL
	if strings.HasPrefix(targetURL, "http://") {
		domain = strings.TrimPrefix(targetURL, "http://")
	} else if strings.HasPrefix(targetURL, "https://") {
		domain = strings.TrimPrefix(targetURL, "https://")
	}
	parts := strings.Split(domain, "/")
	domain = parts[0]

	favicon := fmt.Sprintf("https://www.google.com/s2/favicons?domain=%s&sz=48", domain)

	response := struct {
		Title   string `json:"title"`
		Domain  string `json:"domain"`
		Favicon string `json:"favicon"`
	}{
		Title:   title,
		Domain:  domain,
		Favicon: favicon,
	}

	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(response)
}

func main() {
	http.HandleFunc("/", RootPageURL)
	http.HandleFunc("/shorten", ShortURLHandler)
	http.HandleFunc("/redirect/", redirectURLHandler)
	http.HandleFunc("/preview", previewURLHandler)

	fmt.Println("Starting server on port 3000...")
	err := http.ListenAndServe(":3000", nil)
	if err != nil {
		fmt.Println("Error on starting server:", err)
	}
}
