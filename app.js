document.addEventListener('DOMContentLoaded', () => {
    // Elements
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    
    const uploadPanel = document.getElementById('uploadPanel');
    const actionPanel = document.getElementById('actionPanel');
    const previewPanel = document.getElementById('previewPanel');
    
    const previewImage = document.getElementById('previewImage');
    const resultImage = document.getElementById('resultImage');
    const resultWrapper = document.getElementById('resultWrapper');
    
    const processBtn = document.getElementById('processBtn');
    const resetBtn = document.getElementById('resetBtn');
    const downloadBtn = document.getElementById('downloadBtn');
    const enhanceType = document.getElementById('enhanceType');
    
    const loadingOverlay = document.getElementById('loadingOverlay');
    const toast = document.getElementById('toast');

    let currentFile = null;

    // --- Backend API Base URL ---
    // Make sure the FastAPI server is running on this port
    const API_URL = 'http://127.0.0.1:8000/api/enhance';

    // Drag and Drop Events
    dropZone.addEventListener('click', () => fileInput.click());

    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        
        if (e.dataTransfer.files.length) {
            handleFileSelect(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length) {
            handleFileSelect(e.target.files[0]);
        }
    });

    function handleFileSelect(file) {
        if (!file.type.startsWith('image/')) {
            showToast('Please select a valid image file!', 'error');
            return;
        }

        currentFile = file;
        const reader = new FileReader();
        
        reader.onload = (e) => {
            previewImage.src = e.target.result;
            
            // UI Transitions
            uploadPanel.classList.add('hidden');
            actionPanel.classList.remove('hidden');
            previewPanel.classList.remove('hidden');
            resultWrapper.classList.add('hidden'); // hide result inside preview panel
            
            // Adjust layout to center the single image originally
            document.getElementById('comparisonContainer').style.gridTemplateColumns = '1fr';
        };
        
        reader.readAsDataURL(file);
    }

    // Process Image
    processBtn.addEventListener('click', async () => {
        if (!currentFile) return;

        // Show loading
        loadingOverlay.classList.remove('hidden');
        
        const formData = new FormData();
        formData.append('image', currentFile);
        formData.append('enhancement_type', enhanceType.value);

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                body: formData,
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.detail || 'Failed to process image');
            }

            // Get image blob
            const blob = await response.blob();
            const objectUrl = URL.createObjectURL(blob);
            
            // Display Result
            resultImage.src = objectUrl;
            downloadBtn.href = objectUrl;
            // Generate a filename based on original
            const ext = currentFile.name.split('.').pop() || 'jpg';
            const name = currentFile.name.replace(`.${ext}`, '');
            downloadBtn.download = `${name}_pearl_enhanced.${ext}`;
            
            // Update Layout to side-by-side
            if (window.innerWidth >= 800) {
                document.getElementById('comparisonContainer').style.gridTemplateColumns = '1fr 1fr';
            }
            resultWrapper.classList.remove('hidden');
            
            showToast('Image enhanced successfully!', 'success');

        } catch (error) {
            console.error('API Error:', error);
            showToast('Error: Could not connect to the backend server. Is it running?', 'error');
        } finally {
            // Hide loading
            loadingOverlay.classList.add('hidden');
        }
    });

    // Reset Flow
    resetBtn.addEventListener('click', () => {
        currentFile = null;
        fileInput.value = '';
        previewImage.src = '';
        resultImage.src = '';
        
        uploadPanel.classList.remove('hidden');
        actionPanel.classList.add('hidden');
        previewPanel.classList.add('hidden');
    });

    // Toast Notification logic
    function showToast(message, type = 'success') {
        toast.textContent = message;
        toast.className = `toast show ${type}`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
});
