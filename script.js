document.addEventListener('DOMContentLoaded', () => {
    const bookInput = document.getElementById('bookInput');
    const addBtn = document.getElementById('addBtn');
    const bookList = document.getElementById('bookList');
    const clearBtn = document.getElementById('clearBtn');
    const emptyState = document.getElementById('emptyState');

    // State
    let library = [];

    // Local Storage Helpers
    const saveLocal = () => {
        localStorage.setItem('myLibrary', JSON.stringify(library));
    };

    const loadLocal = () => {
        const stored = localStorage.getItem('myLibrary');
        if (stored) {
            library = JSON.parse(stored);
        }
    };

    // Render Function (The core of the logic)
    const renderBooks = () => {
        // Clear current list
        bookList.innerHTML = '';

        // Handle empty state
        if (library.length === 0) {
            emptyState.classList.remove('hidden');
            clearBtn.style.display = 'none';
        } else {
            emptyState.classList.add('hidden');
            clearBtn.style.display = 'block';
        }

        // Build list items
        library.forEach((book, index) => {
            const li = document.createElement('li');
            li.className = `book-item ${book.isRead ? 'status-read' : 'status-unread'}`;
            li.style.animationDelay = `${index * 0.05}s`; // Staggered animation

            // Book DOM Structure
            li.innerHTML = `
                <div class="book-content">
                    <span class="book-title">${escapeHtml(book.title)}</span>
                </div>
                <div class="actions">
                    <button class="btn status-btn" onclick="toggleRead(${book.id})">
                        ${book.isRead ? 'Read' : 'To Read'}
                    </button>
                    <button class="btn delete-btn" onclick="deleteBook(${book.id})" title="Remove">
                        &times;
                    </button>
                </div>
            `;
            
            bookList.appendChild(li);
        });
    };

    // Helper to prevent XSS
    const escapeHtml = (text) => {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    };

    // Feature Logic
    const addBook = () => {
        const title = bookInput.value.trim();
        if (title === "") {
            bookInput.focus();
            return;
        }

        const newBook = {
            id: Date.now(), // Simple unique ID
            title: title,
            isRead: false
        };

        library.push(newBook);
        saveLocal();
        renderBooks();
        
        bookInput.value = '';
        bookInput.focus();
    };

    // Make these available globally for the onclick handlers in HTML string
    window.toggleRead = (id) => {
        const book = library.find(b => b.id === id);
        if (book) {
            book.isRead = !book.isRead;
            saveLocal();
            renderBooks();
        }
    };

    window.deleteBook = (id) => {
        library = library.filter(b => b.id !== id);
        saveLocal();
        renderBooks();
    };

    // Modal Elements
    const confirmModal = document.getElementById('confirmModal');
    const cancelClearBtn = document.getElementById('cancelClearBtn');
    const confirmClearBtn = document.getElementById('confirmClearBtn');

    const toggleModal = (show) => {
        if (show) {
            confirmModal.classList.remove('hidden');
            // Small timeout to allow display:block to apply before opacity transition
            setTimeout(() => confirmModal.classList.add('active'), 10);
        } else {
            confirmModal.classList.remove('active');
            setTimeout(() => confirmModal.classList.add('hidden'), 200);
        }
    };

    const clearList = () => {
        // Show custom modal instead of native confirm
        toggleModal(true);
    };

    // Modal Events
    cancelClearBtn.addEventListener('click', () => {
        toggleModal(false);
    });

    confirmClearBtn.addEventListener('click', () => {
        library = [];
        saveLocal();
        renderBooks();
        toggleModal(false);
    });

    // Event Listeners
    addBtn.addEventListener('click', addBook);
    
    bookInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addBook();
        }
    });

    clearBtn.addEventListener('click', clearList);

    // Initial Load
    loadLocal();
    renderBooks();
});
