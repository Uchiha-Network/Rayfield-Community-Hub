// News page JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize news functionality
    initializeNewsPage();
});

function initializeNewsPage() {
    // Load bookmarks from localStorage
    loadBookmarks();
    
    // Set up event listeners
    setupSearch();
    setupFilters();
    setupViewToggle();
    setupBookmarksToggle();
    setupBookmarks();
    setupKeyboardNavigation();
    
    // Initial filter application
    applyFilters();
}

// Search functionality
function setupSearch() {
    const searchInput = document.getElementById('news-search');
    const clearButton = document.querySelector('.clear-search');
    
    searchInput.addEventListener('input', function() {
        applyFilters();
        toggleClearButton();
    });
    
    clearButton.addEventListener('click', function() {
        searchInput.value = '';
        searchInput.focus();
        applyFilters();
        toggleClearButton();
    });
    
    function toggleClearButton() {
        clearButton.style.display = searchInput.value ? 'block' : 'none';
    }
}

// Filter buttons
function setupFilters() {
    const filterButtons = document.querySelectorAll('.filter-btn');
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            applyFilters();
        });
    });
}

// View toggle (grid/list)
function setupViewToggle() {
    const viewButtons = document.querySelectorAll('.view-toggle[data-view]');
    
    viewButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all view buttons
            document.querySelectorAll('.view-toggle[data-view]').forEach(btn => btn.classList.remove('active'));
            // Add active class to clicked button
            this.classList.add('active');
            
            const view = this.dataset.view;
            toggleView(view);
        });
    });
}

// Bookmarks sidebar toggle
function setupBookmarksToggle() {
    const bookmarksToggle = document.getElementById('bookmarks-toggle');
    const sidebar = document.querySelector('.bookmarks-sidebar');
    const sidebarToggle = document.querySelector('.sidebar-toggle');
    
    bookmarksToggle.addEventListener('click', function() {
        sidebar.classList.toggle('open');
        const isOpen = sidebar.classList.contains('open');
        bookmarksToggle.setAttribute('aria-label', isOpen ? 'Hide bookmarks' : 'Show bookmarks');
        bookmarksToggle.classList.toggle('active', isOpen);
    });
    
    sidebarToggle.addEventListener('click', function() {
        sidebar.classList.remove('open');
        bookmarksToggle.classList.remove('active');
        bookmarksToggle.setAttribute('aria-label', 'Show bookmarks');
    });
    
    // Close sidebar when clicking outside
    document.addEventListener('click', function(e) {
        if (!sidebar.contains(e.target) && !bookmarksToggle.contains(e.target)) {
            sidebar.classList.remove('open');
            bookmarksToggle.classList.remove('active');
            bookmarksToggle.setAttribute('aria-label', 'Show bookmarks');
        }
    });
}

// Toggle between grid and list view
function toggleView(view) {
    const newsGrid = document.querySelector('.news-grid');
    
    if (view === 'list') {
        newsGrid.classList.add('list-view');
    } else {
        newsGrid.classList.remove('list-view');
    }
}

// Bookmark functionality
function setupBookmarks() {
    const bookmarkButtons = document.querySelectorAll('.bookmark-btn');
    
    bookmarkButtons.forEach(button => {
        button.addEventListener('click', function() {
            const articleId = this.dataset.id;
            toggleBookmark(articleId, this);
        });
    });
}

// Toggle bookmark for an article
function toggleBookmark(articleId, button) {
    const bookmarks = getBookmarks();
    const isBookmarked = bookmarks.includes(articleId);
    
    if (isBookmarked) {
        // Remove bookmark
        const index = bookmarks.indexOf(articleId);
        bookmarks.splice(index, 1);
        button.innerHTML = '<i class="far fa-bookmark" aria-hidden="true"></i>';
        button.setAttribute('aria-label', 'Bookmark this article');
        announceToScreenReader('Article removed from bookmarks');
    } else {
        // Add bookmark
        bookmarks.push(articleId);
        button.innerHTML = '<i class="fas fa-bookmark" aria-hidden="true"></i>';
        button.setAttribute('aria-label', 'Remove bookmark');
        announceToScreenReader('Article added to bookmarks');
    }
    
    // Save to localStorage
    localStorage.setItem('newsBookmarks', JSON.stringify(bookmarks));
    
    // Update bookmarks sidebar
    updateBookmarksSidebar();
}

// Get bookmarks from localStorage
function getBookmarks() {
    const bookmarks = localStorage.getItem('newsBookmarks');
    return bookmarks ? JSON.parse(bookmarks) : [];
}

// Load bookmarks on page load
function loadBookmarks() {
    const bookmarks = getBookmarks();
    
    bookmarks.forEach(articleId => {
        const button = document.querySelector(`[data-id="${articleId}"]`);
        if (button) {
            button.innerHTML = '<i class="fas fa-bookmark" aria-hidden="true"></i>';
            button.setAttribute('aria-label', 'Remove bookmark');
        }
    });
    
    updateBookmarksSidebar();
}

// Update bookmarks sidebar
function updateBookmarksSidebar() {
    const bookmarks = getBookmarks();
    const bookmarksList = document.querySelector('.bookmarks-list');
    
    if (bookmarks.length === 0) {
        bookmarksList.innerHTML = '<p class="no-bookmarks">No bookmarked articles yet. Click the bookmark icon on articles you want to save.</p>';
        return;
    }
    
    let html = '';
    bookmarks.forEach(articleId => {
        const article = document.querySelector(`[data-id="${articleId}"]`).closest('.news-card');
        if (article) {
            const title = article.querySelector('.news-title').textContent;
            const category = article.querySelector('.news-category').textContent;
            const date = article.querySelector('time').textContent;
            
            html += `
                <div class="bookmark-item" data-id="${articleId}">
                    <div class="bookmark-info">
                        <h4>${title}</h4>
                        <span class="bookmark-meta">${category} • ${date}</span>
                    </div>
                    <button type="button" class="remove-bookmark" aria-label="Remove from bookmarks" data-id="${articleId}">
                        <i class="fas fa-times" aria-hidden="true"></i>
                    </button>
                </div>
            `;
        }
    });
    
    bookmarksList.innerHTML = html;
    
    // Add event listeners to remove buttons
    document.querySelectorAll('.remove-bookmark').forEach(button => {
        button.addEventListener('click', function() {
            const articleId = this.dataset.id;
            toggleBookmark(articleId, document.querySelector(`[data-id="${articleId}"]`));
        });
    });
}

// Apply filters and search
function applyFilters() {
    const searchTerm = document.getElementById('news-search').value.toLowerCase();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    const newsCards = document.querySelectorAll('.news-card');
    let visibleCount = 0;
    
    newsCards.forEach(card => {
        const title = card.querySelector('.news-title').textContent.toLowerCase();
        const excerpt = card.querySelector('.news-excerpt').textContent.toLowerCase();
        const content = card.querySelector('.news-content') ? card.querySelector('.news-content').textContent.toLowerCase() : '';
        const category = card.dataset.category;
        
        const matchesSearch = !searchTerm || 
            title.includes(searchTerm) || 
            excerpt.includes(searchTerm) || 
            content.includes(searchTerm);
        
        const matchesFilter = activeFilter === 'all' || category === activeFilter;
        
        if (matchesSearch && matchesFilter) {
            card.style.display = 'block';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    // Update results announcement
    const resultsDiv = document.querySelector('.news-results');
    if (visibleCount === 0) {
        resultsDiv.textContent = 'No articles match your current filters.';
    } else {
        resultsDiv.textContent = `Showing ${visibleCount} article${visibleCount === 1 ? '' : 's'}.`;
    }
}

// Keyboard navigation
function setupKeyboardNavigation() {
    // Add keyboard support for filter buttons
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // Close any open details
            document.querySelectorAll('details[open]').forEach(details => {
                details.removeAttribute('open');
            });
        }
    });
}

// Screen reader announcements
function announceToScreenReader(message) {
    const announcement = document.createElement('div');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    announcement.style.position = 'absolute';
    announcement.style.left = '-10000px';
    announcement.style.width = '1px';
    announcement.style.height = '1px';
    announcement.style.overflow = 'hidden';
    
    announcement.textContent = message;
    document.body.appendChild(announcement);
    
    setTimeout(() => {
        document.body.removeChild(announcement);
    }, 1000);
}