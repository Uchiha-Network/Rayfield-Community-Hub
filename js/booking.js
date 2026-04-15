// Booking page JavaScript functionality
document.addEventListener('DOMContentLoaded', function() {
    // Initialize booking functionality
    initializeBookingPage();
});

function initializeBookingPage() {
    // Set up multi-step form
    setupMultiStepForm();
    
    // Set up form validation
    setupFormValidation();
    
    // Set up date restrictions
    setupDateRestrictions();
    
    // Set up keyboard navigation
    setupKeyboardNavigation();
    
    // Set up registration form
    setupRegistrationForm();
    
    // Initialize first step
    showStep(1);
}

// Multi-step form functionality
function setupMultiStepForm() {
    const nextBtn = document.getElementById('next-step');
    const prevBtn = document.getElementById('prev-step');
    const submitBtn = document.getElementById('submit-booking');
    
    let currentStep = 1;
    const totalSteps = 4;
    
    nextBtn.addEventListener('click', function() {
        if (validateCurrentStep(currentStep)) {
            if (currentStep < totalSteps) {
                currentStep++;
                showStep(currentStep);
                updateStepIndicators(currentStep);
            }
        }
    });
    
    prevBtn.addEventListener('click', function() {
        if (currentStep > 1) {
            currentStep--;
            showStep(currentStep);
            updateStepIndicators(currentStep);
        }
    });
    
    // Update summary on form changes
    document.getElementById('booking-form').addEventListener('change', updateBookingSummary);
    document.getElementById('booking-form').addEventListener('input', updateBookingSummary);
}

function showStep(stepNumber) {
    // Hide all steps
    document.querySelectorAll('.form-step').forEach(step => {
        step.classList.remove('active');
    });
    
    // Show current step
    const currentStep = document.querySelector(`.form-step[data-step="${stepNumber}"]`);
    if (currentStep) {
        currentStep.classList.add('active');
    }
    
    // Update navigation buttons
    updateNavigationButtons(stepNumber);
    
    // Announce step change to screen readers
    announceToScreenReader(`Step ${stepNumber} of 4: ${getStepTitle(stepNumber)}`);
}

function getStepTitle(stepNumber) {
    const titles = {
        1: 'Choose a Space',
        2: 'Select Date & Time',
        3: 'Contact Details',
        4: 'Terms & Confirmation'
    };
    return titles[stepNumber] || '';
}

function updateNavigationButtons(stepNumber) {
    const prevBtn = document.getElementById('prev-step');
    const nextBtn = document.getElementById('next-step');
    const submitBtn = document.getElementById('submit-booking');
    
    prevBtn.style.display = stepNumber > 1 ? 'block' : 'none';
    nextBtn.style.display = stepNumber < 4 ? 'block' : 'none';
    submitBtn.style.display = stepNumber === 4 ? 'block' : 'none';
}

function updateStepIndicators(currentStep) {
    document.querySelectorAll('.step-indicator').forEach((indicator, index) => {
        const stepNumber = index + 1;
        indicator.classList.toggle('active', stepNumber <= currentStep);
    });
}

// Form validation
function validateCurrentStep(stepNumber) {
    let isValid = true;
    const currentStep = document.querySelector(`.form-step[data-step="${stepNumber}"]`);
    const requiredFields = currentStep.querySelectorAll('[required]');
    
    requiredFields.forEach(field => {
        if (!validateField(field)) {
            isValid = false;
        }
    });
    
    // Step-specific validation
    if (stepNumber === 1) {
        // Check if a space is selected
        const spaceSelected = document.querySelector('input[name="space"]:checked');
        if (!spaceSelected) {
            isValid = false;
            // Show error for space selection
            const spaceOptions = document.querySelector('.space-options');
            if (spaceOptions) {
                let errorDiv = spaceOptions.querySelector('.error-message');
                if (!errorDiv) {
                    errorDiv = document.createElement('div');
                    errorDiv.className = 'error-message';
                    errorDiv.setAttribute('role', 'alert');
                    spaceOptions.appendChild(errorDiv);
                }
                errorDiv.textContent = 'Please select a space to continue.';
                errorDiv.style.display = 'block';
            }
        } else {
            // Hide error if space is selected
            const errorDiv = document.querySelector('.space-options .error-message');
            if (errorDiv) {
                errorDiv.style.display = 'none';
            }
        }
    } else if (stepNumber === 2) {
        isValid = validateDateTime() && isValid;
    }
    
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
        case 'booking-name':
            if (!field.value.trim()) {
                isValid = false;
                message = 'Full name is required';
            } else if (field.value.trim().length < 2) {
                isValid = false;
                message = 'Name must be at least 2 characters';
            }
            break;
            
        case 'booking-email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!field.value.trim()) {
                isValid = false;
                message = 'Email address is required';
            } else if (!emailRegex.test(field.value)) {
                isValid = false;
                message = 'Please enter a valid email address';
            }
            break;
            
        case 'booking-phone':
            if (!field.value.trim()) {
                isValid = false;
                message = 'Phone number is required';
            } else if (!/^[\+]?[1-9][\d]{0,15}$/.test(field.value.replace(/[\s\-\(\)]/g, ''))) {
                isValid = false;
                message = 'Please enter a valid phone number';
            }
            break;
            
        case 'attendees':
            const space = document.querySelector('input[name="space"]:checked');
            if (space && field.value) {
                const capacity = getSpaceCapacity(space.value);
                if (parseInt(field.value) > capacity) {
                    isValid = false;
                    message = `Maximum capacity for this space is ${capacity} people`;
                }
            }
            break;
            
        case 'booking-purpose':
            if (!field.value.trim()) {
                isValid = false;
                message = 'Please describe the purpose of your booking';
            } else if (field.value.trim().length < 10) {
                isValid = false;
                message = 'Please provide more detail about your booking purpose';
            }
            break;
    }
    
    if (!isValid) {
        formGroup.classList.add('error');
        const errorElement = document.createElement('span');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        field.parentNode.insertBefore(errorElement, field.nextSibling);
    } else if (field.value && field.id !== 'special-needs' && field.id !== 'organization') {
        formGroup.classList.add('success');
    }
    
    return isValid;
}

function getSpaceCapacity(spaceId) {
    const capacities = {
        'community-room-a': 50,
        'community-room-b': 30,
        'wellness-studio': 20,
        'outdoor-pavilion': 75
    };
    return capacities[spaceId] || 0;
}

function validateDateTime() {
    const dateField = document.getElementById('booking-date');
    const startTimeField = document.getElementById('start-time');
    const durationField = document.getElementById('duration');
    
    let isValid = true;
    
    // Check if date is in the future
    if (dateField.value) {
        const selectedDate = new Date(dateField.value);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        if (selectedDate < today) {
            showFieldError(dateField, 'Please select a future date');
            isValid = false;
        }
    }
    
    // Check if booking is during business hours (8 AM - 8 PM)
    if (startTimeField.value && durationField.value) {
        const startHour = parseInt(startTimeField.value.split(':')[0]);
        const duration = parseInt(durationField.value);
        const endHour = startHour + duration;
        
        if (startHour < 8 || endHour > 20) {
            showFieldError(startTimeField, 'Bookings must be between 8:00 AM and 8:00 PM');
            isValid = false;
        }
    }
    
    return isValid;
}

function showFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    const errorMessage = formGroup.querySelector('.error-message');
    
    if (!errorMessage) {
        formGroup.classList.add('error');
        const errorElement = document.createElement('span');
        errorElement.className = 'error-message';
        errorElement.textContent = message;
        field.parentNode.insertBefore(errorElement, field.nextSibling);
    }
}

// Date restrictions
function setupDateRestrictions() {
    const dateField = document.getElementById('booking-date');
    const today = new Date();
    const maxDate = new Date();
    maxDate.setMonth(today.getMonth() + 3); // Allow bookings up to 3 months in advance
    
    dateField.min = today.toISOString().split('T')[0];
    dateField.max = maxDate.toISOString().split('T')[0];
}

// Booking summary
function updateBookingSummary() {
    const summaryContent = document.getElementById('summary-content');
    
    const space = document.querySelector('input[name="space"]:checked');
    const date = document.getElementById('booking-date').value;
    const startTime = document.getElementById('start-time').value;
    const duration = document.getElementById('duration').value;
    const attendees = document.getElementById('attendees').value;
    
    if (!space || !date || !startTime || !duration || !attendees) {
        summaryContent.innerHTML = '<p>Please complete the form to see your booking summary.</p>';
        return;
    }
    
    const spaceName = getSpaceName(space.value);
    const startTimeFormatted = formatTime(startTime);
    const endTime = calculateEndTime(startTime, duration);
    const endTimeFormatted = formatTime(endTime);
    const cost = calculateCost(space.value, duration, attendees);
    
    const dateObj = new Date(date);
    const dateFormatted = dateObj.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    summaryContent.innerHTML = `
        <div class="summary-item">
            <span>Space:</span>
            <span>${spaceName}</span>
        </div>
        <div class="summary-item">
            <span>Date:</span>
            <span>${dateFormatted}</span>
        </div>
        <div class="summary-item">
            <span>Time:</span>
            <span>${startTimeFormatted} - ${endTimeFormatted}</span>
        </div>
        <div class="summary-item">
            <span>Duration:</span>
            <span>${duration} hour${duration > 1 ? 's' : ''}</span>
        </div>
        <div class="summary-item">
            <span>Attendees:</span>
            <span>${attendees} people</span>
        </div>
        <div class="summary-item">
            <span>Estimated Cost:</span>
            <span>$${cost}</span>
        </div>
    `;
}

function getSpaceName(spaceId) {
    const names = {
        'community-room-a': 'Community Room A',
        'community-room-b': 'Community Room B',
        'wellness-studio': 'Wellness Studio',
        'outdoor-pavilion': 'Outdoor Pavilion'
    };
    return names[spaceId] || '';
}

function formatTime(timeString) {
    const [hours, minutes] = timeString.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
}

function calculateEndTime(startTime, duration) {
    const [hours, minutes] = startTime.split(':').map(Number);
    const totalMinutes = hours * 60 + minutes + (duration * 60);
    const endHours = Math.floor(totalMinutes / 60);
    const endMinutes = totalMinutes % 60;
    return `${endHours.toString().padStart(2, '0')}:${endMinutes.toString().padStart(2, '0')}`;
}

function calculateCost(spaceId, duration, attendees) {
    const baseRates = {
        'community-room-a': 50,
        'community-room-b': 35,
        'wellness-studio': 40,
        'outdoor-pavilion': 30
    };
    
    const rate = baseRates[spaceId] || 0;
    return rate * duration;
}

// Form submission
function setupFormValidation() {
    const form = document.getElementById('booking-form');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateCurrentStep(4)) {
            // Simulate form submission
            showBookingSuccess();
        }
    });
    
    // Real-time validation
    const inputs = form.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') || this.value) {
                validateField(this);
            }
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateField(this);
            }
            updateBookingSummary();
        });
    });
}

function showBookingSuccess() {
    const form = document.getElementById('booking-form');
    const submitBtn = document.getElementById('submit-booking');
    const originalText = submitBtn.textContent;
    
    // Disable form and show success
    submitBtn.disabled = true;
    submitBtn.textContent = 'Booking Submitted!';
    submitBtn.style.background = '#28a745';
    
    // Announce to screen readers
    announceToScreenReader('Your booking request has been submitted successfully. You will receive a confirmation email within 24 hours.');
    
    // Show registration section after a short delay
    setTimeout(() => {
        const bookingSection = document.querySelector('.booking-section');
        const registrationSection = document.getElementById('registration-section');
        
        bookingSection.style.display = 'none';
        registrationSection.style.display = 'block';
        
        // Scroll to registration section
        registrationSection.scrollIntoView({ behavior: 'smooth' });
        
        // Focus on first registration field
        const firstNameField = document.getElementById('reg-first-name');
        if (firstNameField) {
            firstNameField.focus();
        }
        
        announceToScreenReader('Registration section now visible. Create an account to manage your bookings and access community resources.');
    }, 2000);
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
}

// Registration form handling
function setupRegistrationForm() {
    const registrationForm = document.getElementById('registration-form');
    const skipBtn = document.getElementById('skip-registration');
    const createAccountBtn = document.getElementById('create-account');
    
    if (!registrationForm) return;
    
    // Skip registration
    skipBtn.addEventListener('click', function() {
        resetToBookingForm();
    });
    
    // Handle registration form submission
    registrationForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateRegistrationForm()) {
            showRegistrationSuccess();
        }
    });
    
    // Real-time validation for registration form
    const regInputs = registrationForm.querySelectorAll('input');
    regInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (this.hasAttribute('required') || this.value) {
                validateRegistrationField(this);
            }
        });
        
        input.addEventListener('input', function() {
            if (this.classList.contains('error')) {
                validateRegistrationField(this);
            }
        });
    });
}

function validateRegistrationForm() {
    let isValid = true;
    const requiredFields = document.querySelectorAll('#registration-form [required]');
    
    requiredFields.forEach(field => {
        if (!validateRegistrationField(field)) {
            isValid = false;
        }
    });
    
    // Check password match
    const password = document.getElementById('reg-password');
    const confirmPassword = document.getElementById('reg-confirm-password');
    
    if (password.value !== confirmPassword.value) {
        showFieldError(confirmPassword, 'Passwords do not match');
        isValid = false;
    } else {
        hideFieldError(confirmPassword);
    }
    
    return isValid;
}

function validateRegistrationField(field) {
    const formGroup = field.closest('.form-group');
    const errorMessage = formGroup.querySelector('.error-message');
    
    let isValid = true;
    let message = '';
    
    switch (field.name) {
        case 'firstName':
        case 'lastName':
            if (!field.value.trim()) {
                message = 'This field is required';
                isValid = false;
            } else if (field.value.trim().length < 2) {
                message = 'Must be at least 2 characters';
                isValid = false;
            }
            break;
            
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!field.value.trim()) {
                message = 'Email is required';
                isValid = false;
            } else if (!emailRegex.test(field.value)) {
                message = 'Please enter a valid email address';
                isValid = false;
            }
            break;
            
        case 'password':
            if (!field.value) {
                message = 'Password is required';
                isValid = false;
            } else if (field.value.length < 8) {
                message = 'Password must be at least 8 characters';
                isValid = false;
            }
            break;
            
        case 'confirmPassword':
            // This is handled separately in validateRegistrationForm
            break;
            
        case 'terms':
            if (!field.checked) {
                message = 'You must agree to the terms and conditions';
                isValid = false;
            }
            break;
    }
    
    if (!isValid) {
        showFieldError(field, message);
    } else {
        hideFieldError(field);
    }
    
    return isValid;
}

function showFieldError(field, message) {
    const formGroup = field.closest('.form-group');
    const errorDiv = formGroup.querySelector('.error-message');
    field.classList.add('error');
    errorDiv.textContent = message;
    errorDiv.style.display = 'block';
}

function hideFieldError(field) {
    const formGroup = field.closest('.form-group');
    const errorDiv = formGroup.querySelector('.error-message');
    field.classList.remove('error');
    errorDiv.style.display = 'none';
}

function showRegistrationSuccess() {
    const registrationSection = document.getElementById('registration-section');
    const createAccountBtn = document.getElementById('create-account');
    const originalText = createAccountBtn.textContent;
    
    // Disable form and show success
    createAccountBtn.disabled = true;
    createAccountBtn.textContent = 'Account Created!';
    createAccountBtn.style.background = '#28a745';
    
    // Announce to screen readers
    announceToScreenReader('Account created successfully! Welcome to our community.');
    
    // Reset to booking form after success
    setTimeout(() => {
        resetToBookingForm();
    }, 3000);
}

function resetToBookingForm() {
    const bookingSection = document.querySelector('.booking-section');
    const registrationSection = document.getElementById('registration-section');
    const form = document.getElementById('booking-form');
    const submitBtn = document.getElementById('submit-booking');
    
    // Hide registration, show booking
    registrationSection.style.display = 'none';
    bookingSection.style.display = 'block';
    
    // Reset booking form
    form.reset();
    showStep(1);
    updateStepIndicators(1);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit Booking';
    submitBtn.style.background = '';
    updateBookingSummary();
    
    // Scroll back to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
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