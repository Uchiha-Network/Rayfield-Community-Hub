// Events page JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize events functionality
    initializeEventsPage();
});

function initializeEventsPage() {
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
    const searchInput = document.getElementById('events-search');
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
    const eventsGrid = document.querySelector('.events-grid');
    
    if (view === 'list') {
        eventsGrid.classList.add('list-view');
    } else {
        eventsGrid.classList.remove('list-view');
    }
}

// Bookmark functionality
function setupBookmarks() {
    const bookmarkButtons = document.querySelectorAll('.bookmark-btn');
    
    bookmarkButtons.forEach(button => {
        button.addEventListener('click', function() {
            const eventId = this.dataset.id;
            toggleBookmark(eventId, this);
        });
    });
}

// Toggle bookmark for an event
function toggleBookmark(eventId, button) {
    const bookmarks = getBookmarks();
    const isBookmarked = bookmarks.includes(eventId);
    
    if (isBookmarked) {
        // Remove bookmark
        const index = bookmarks.indexOf(eventId);
        bookmarks.splice(index, 1);
        button.innerHTML = '<i class="far fa-bookmark" aria-hidden="true"></i>';
        button.setAttribute('aria-label', 'Bookmark this event');
        announceToScreenReader('Event removed from bookmarks');
    } else {
        // Add bookmark
        bookmarks.push(eventId);
        button.innerHTML = '<i class="fas fa-bookmark" aria-hidden="true"></i>';
        button.setAttribute('aria-label', 'Remove bookmark');
        announceToScreenReader('Event added to bookmarks');
    }
    
    // Save to localStorage
    localStorage.setItem('eventsBookmarks', JSON.stringify(bookmarks));
    
    // Update bookmarks sidebar
    updateBookmarksSidebar();
}

// Get bookmarks from localStorage
function getBookmarks() {
    const bookmarks = localStorage.getItem('eventsBookmarks');
    return bookmarks ? JSON.parse(bookmarks) : [];
}

// Load bookmarks on page load
function loadBookmarks() {
    const bookmarks = getBookmarks();
    
    bookmarks.forEach(eventId => {
        const button = document.querySelector(`[data-id="${eventId}"]`);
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
        bookmarksList.innerHTML = '<p class="no-bookmarks">No bookmarked events yet. Click the bookmark icon on events you want to save.</p>';
        return;
    }
    
    let html = '';
    bookmarks.forEach(eventId => {
        const event = document.querySelector(`[data-id="${eventId}"]`).closest('.event-card');
        if (event) {
            const title = event.querySelector('.event-title').textContent;
            const category = event.querySelector('.event-category').textContent;
            const dateTime = event.querySelector('time').textContent;
            
            html += `
                <div class="bookmark-item" data-id="${eventId}">
                    <div class="bookmark-info">
                        <h4>${title}</h4>
                        <span class="bookmark-meta">${category} • ${dateTime}</span>
                    </div>
                    <button type="button" class="remove-bookmark" aria-label="Remove from bookmarks" data-id="${eventId}">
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
            const eventId = this.dataset.id;
            toggleBookmark(eventId, document.querySelector(`[data-id="${eventId}"]`));
        });
    });
}

// Apply filters and search
function applyFilters() {
    const searchTerm = document.getElementById('events-search').value.toLowerCase();
    const activeFilter = document.querySelector('.filter-btn.active').dataset.filter;
    const eventCards = document.querySelectorAll('.event-card');
    let visibleCount = 0;
    
    eventCards.forEach(card => {
        const title = card.querySelector('.event-title').textContent.toLowerCase();
        const excerpt = card.querySelector('.event-excerpt').textContent.toLowerCase();
        const content = card.querySelector('.event-content') ? card.querySelector('.event-content').textContent.toLowerCase() : '';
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
    const resultsDiv = document.querySelector('.events-results');
    if (visibleCount === 0) {
        resultsDiv.textContent = 'No events match your current filters.';
    } else {
        resultsDiv.textContent = `Showing ${visibleCount} event${visibleCount === 1 ? '' : 's'}.`;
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