// Contact page JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize contact functionality
    initializeContactPage();
});

function initializeContactPage() {
    // Set up form validation and submission
    setupContactForm();
    
    // Set up keyboard navigation
    setupKeyboardNavigation();
}

// Contact form functionality
function setupContactForm() {
    const form = document.getElementById('contact-form');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            // Simulate form submission
            showSuccessMessage();
            form.reset();
        }
    });
    
    // Real-time validation
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            validateField(this);
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateField(this);
            }
        });
    });
}

// Form validation
function validateForm() {
    let isValid = true;
    const requiredFields = document.querySelectorAll('#contact-form [required]');
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    return isValid;
}

function validateField(field) {
    const formGroup = field.closest('.form-group');
    const errorMessage = formGroup.querySelector('.error-message');
    
    // Remove existing error messages
    if (errorMessage) {
        errorMessage.remove();
    }
    
    // Remove existing classes
    formGroup.classList.remove('error', 'success');
    
    let isValid = true;
    let message = '';
    
    // Validation logic
    switch (field.id) {
        case 'name':
            if (!field.value.trim()) {
                isValid = false;
                message = 'Full name is required';
            } else if (field.value.trim().length < 2) {
                isValid = false;
                message = 'Name must be at least 2 characters';
            }
            break;
            
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!field.value.trim()) {
                isValid = false;
                message = 'Email address is required';
            } else if (!emailRegex.test(field.value)) {
                isValid = false;
                message = 'Please enter a valid email address';
            }
            break;
            
        case 'phone':
            if (field.value && !/^[\+]?[1-9][\d]{0,15}$/.test(field.value.replace(/[\s\-\(\)]/g, ''))) {
                isValid = false;
                message = 'Please enter a valid phone number';
            }
            break;
            
        case 'subject':
            if (!field.value) {
                isValid = false;
                message = 'Please select a subject';
            }
            break;
            
        case 'message':
            if (!field.value.trim()) {
                isValid = false;
                message = 'Message is required';
            } else if (field.value.trim().length < 10) {
                isValid = false;
                message = 'Message must be at least 10 characters';
            }
            break;
    }
    
    if (!isValid) {
        formGroup.classList.add('error');
        const errorElement = document.createElement('span');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        field.parentNode.insertBefore(errorElement, field.nextSibling);
    } else if (field.value) {
        formGroup.classList.add('success');
    }
    
    return isValid;
}

// Show success message
function showSuccessMessage() {
    const form = document.getElementById('contact-form');
    const submitBtn = form.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    
    // Disable form and show success
    submitBtn.disabled = true;
    submitBtn.textContent = 'Message Sent!';
    submitBtn.style.background = '#28a745';
    
    // Announce to screen readers
    announceToScreenReader('Your message has been sent successfully. We will get back to you within 2 business days.');
    
    // Reset after 3 seconds
    setTimeout(() => {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
        submitBtn.style.background = '';
    }, 3000);
}

// Keyboard navigation
function setupKeyboardNavigation() {
    // Add keyboard support for form navigation
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            // Clear any focused form elements if needed
            const activeElement = document.activeElement;
            if (activeElement && activeElement.blur) {
                activeElement.blur();
            }
        }
    });
    
    // Enhanced tab navigation for form
    const form = document.getElementById('contact-form');
    const focusableElements = form.querySelectorAll('input, select, textarea, button');
    
    form.addEventListener('keydown', function(e) {
        if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA') {
            e.preventDefault();
            const currentIndex = Array.from(focusableElements).indexOf(e.target);
            const nextElement = focusableElements[currentIndex + 1];
            if (nextElement) {
                nextElement.focus();
            }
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