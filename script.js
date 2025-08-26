class FeedbackForm {
    constructor() {
        this.form = document.getElementById('feedbackForm');
        this.successMessage = document.getElementById('successMessage');
        this.submissionsList = document.getElementById('submissionsList');
        this.submissions = this.loadSubmissions();
        
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        this.form.addEventListener('reset', () => this.handleReset());
        
        // Real-time validation
        this.addRealTimeValidation();
        
        // Display existing submissions
        this.displaySubmissions();
    }

    addRealTimeValidation() {
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.addEventListener('blur', () => this.validateField(input));
            input.addEventListener('input', () => this.clearError(input));
        });
    }

    validateField(field) {
        const fieldName = field.name;
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Clear previous error
        this.clearError(field);

        switch (fieldName) {
            case 'name':
                if (!value) {
                    errorMessage = 'Name is required';
                    isValid = false;
                } else if (value.length < 2) {
                    errorMessage = 'Name must be at least 2 characters';
                    isValid = false;
                } else if (!/^[a-zA-Z\s]+$/.test(value)) {
                    errorMessage = 'Name can only contain letters and spaces';
                    isValid = false;
                }
                break;

            case 'email':
                if (!value) {
                    errorMessage = 'Email is required';
                    isValid = false;
                } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                    errorMessage = 'Please enter a valid email address';
                    isValid = false;
                }
                break;

            case 'phone':
                if (value && !/^[\d\s\-\+\(\)]+$/.test(value)) {
                    errorMessage = 'Please enter a valid phone number';
                    isValid = false;
                } else if (value && value.replace(/\D/g, '').length < 10) {
                    errorMessage = 'Phone number must be at least 10 digits';
                    isValid = false;
                }
                break;

            case 'rating':
                if (!value) {
                    errorMessage = 'Please select a rating';
                    isValid = false;
                }
                break;

            case 'category':
                const categorySelected = this.form.querySelector('input[name="category"]:checked');
                if (!categorySelected) {
                    errorMessage = 'Please select a feedback category';
                    isValid = false;
                }
                break;

            case 'comments':
                if (!value) {
                    errorMessage = 'Comments are required';
                    isValid = false;
                } else if (value.length < 10) {
                    errorMessage = 'Comments must be at least 10 characters';
                    isValid = false;
                } else if (value.length > 1000) {
                    errorMessage = 'Comments must be less than 1000 characters';
                    isValid = false;
                }
                break;
        }

        if (!isValid) {
            this.showError(field, errorMessage);
        }

        return isValid;
    }

    showError(field, message) {
        const errorElement = document.getElementById(field.name + 'Error');
        if (errorElement) {
            errorElement.textContent = message;
            field.style.borderColor = '#e74c3c';
        }
    }

    clearError(field) {
        const errorElement = document.getElementById(field.name + 'Error');
        if (errorElement) {
            errorElement.textContent = '';
            field.style.borderColor = '#e1e5e9';
        }
    }

    validateForm() {
        const fields = ['name', 'email', 'phone', 'rating', 'comments'];
        let isFormValid = true;

        fields.forEach(fieldName => {
            const field = this.form.querySelector(`[name="${fieldName}"]`);
            if (field && !this.validateField(field)) {
                isFormValid = false;
            }
        });

        // Special validation for radio buttons
        const categorySelected = this.form.querySelector('input[name="category"]:checked');
        if (!categorySelected) {
            this.showError({ name: 'category' }, 'Please select a feedback category');
            isFormValid = false;
        }

        return isFormValid;
    }

    handleSubmit(e) {
        e.preventDefault();
        
        if (!this.validateForm()) {
            this.showFormError('Please fix the errors above before submitting.');
            return;
        }

        const formData = this.getFormData();
        
        // Add timestamp
        formData.timestamp = new Date().toISOString();
        formData.id = Date.now().toString();

        // Save to submissions
        this.submissions.push(formData);
        this.saveSubmissions();

        // Show success message
        this.showSuccess();
        
        // Reset form
        this.form.reset();
        this.clearAllErrors();
        
        // Update display
        this.displaySubmissions();
    }

    getFormData() {
        const formData = new FormData(this.form);
        const data = {};
        
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        // Handle checkbox
        data.newsletter = this.form.querySelector('#newsletter').checked;
        
        return data;
    }

    handleReset() {
        setTimeout(() => {
            this.clearAllErrors();
            this.hideSuccess();
        }, 10);
    }

    clearAllErrors() {
        const errorElements = this.form.querySelectorAll('.error-message');
        errorElements.forEach(element => {
            element.textContent = '';
        });
        
        const inputs = this.form.querySelectorAll('input, select, textarea');
        inputs.forEach(input => {
            input.style.borderColor = '#e1e5e9';
        });
    }

    showSuccess() {
        this.form.style.display = 'none';
        this.successMessage.classList.remove('hidden');
        
        // Hide success message after 3 seconds and show form again
        setTimeout(() => {
            this.hideSuccess();
        }, 3000);
    }

    showSuccessWithDownload() {
        this.form.style.display = 'none';
        
        // Update success message
        this.successMessage.innerHTML = `
            <h3>Thank you for your feedback!</h3>
            <p>Your feedback has been successfully submitted and saved.</p>
            <p><small>Use the "Download JSON File" button below to get your data.</small></p>
        `;
        this.successMessage.classList.remove('hidden');
        
        // Hide success message after 3 seconds and show form again
        setTimeout(() => {
            this.hideSuccess();
        }, 3000);
    }

    hideSuccess() {
        this.successMessage.classList.add('hidden');
        this.form.style.display = 'block';
    }

    showFormError(message) {
        // Create or update form error message
        let errorDiv = document.querySelector('.form-error');
        if (!errorDiv) {
            errorDiv = document.createElement('div');
            errorDiv.className = 'form-error';
            errorDiv.style.cssText = `
                background: #f8d7da;
                color: #721c24;
                padding: 15px;
                border-radius: 8px;
                margin-bottom: 20px;
                border: 1px solid #f5c6cb;
            `;
            this.form.insertBefore(errorDiv, this.form.firstChild);
        }
        errorDiv.textContent = message;
        
        // Remove error message after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentNode) {
                errorDiv.parentNode.removeChild(errorDiv);
            }
        }, 5000);
    }

    loadSubmissions() {
        try {
            const saved = localStorage.getItem('feedbackSubmissions');
            return saved ? JSON.parse(saved) : [];
        } catch (error) {
            console.error('Error loading submissions:', error);
            return [];
        }
    }

    saveSubmissions() {
        try {
            localStorage.setItem('feedbackSubmissions', JSON.stringify(this.submissions));
        } catch (error) {
            console.error('Error saving submissions:', error);
        }
    }


    displaySubmissions() {
        if (this.submissions.length === 0) {
            this.submissionsList.innerHTML = '<p style="color: #666; font-style: italic;">No submissions yet.</p>';
            return;
        }

        const html = this.submissions
            .slice(-5) // Show last 5 submissions
            .reverse()
            .map(submission => this.createSubmissionHTML(submission))
            .join('');

        this.submissionsList.innerHTML = html;
    }

    createSubmissionHTML(submission) {
        const date = new Date(submission.timestamp).toLocaleString();
        const rating = '★'.repeat(parseInt(submission.rating)) + '☆'.repeat(5 - parseInt(submission.rating));
        
        return `
            <div class="submission-item">
                <h4>${submission.name} - ${submission.category}</h4>
                <p><strong>Email:</strong> ${submission.email}</p>
                ${submission.phone ? `<p><strong>Phone:</strong> ${submission.phone}</p>` : ''}
                <p><strong>Rating:</strong> <span class="rating">${rating} (${submission.rating}/5)</span></p>
                <p><strong>Comments:</strong> ${submission.comments}</p>
                <p><strong>Newsletter:</strong> ${submission.newsletter ? 'Yes' : 'No'}</p>
                <p><strong>Submitted:</strong> ${date}</p>
            </div>
        `;
    }
}

// Initialize the form when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new FeedbackForm();
});

// Add download functionality for JSON data
function downloadCurrentData() {
    const submissions = JSON.parse(localStorage.getItem('feedbackSubmissions') || '[]');
    
    if (submissions.length === 0) {
        alert('No feedback data available for download.');
        return;
    }
    
    const dataStr = JSON.stringify(submissions, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = 'feedback-data.json';
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    
    setTimeout(() => URL.revokeObjectURL(url), 100);
}

// Legacy function for backward compatibility
function downloadFeedbackData() {
    downloadCurrentData();
}