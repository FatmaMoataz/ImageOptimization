            // DOM elements
        const fileInput = document.getElementById('fileInput');
        const browseBtn = document.getElementById('browseBtn');
        const uploadArea = document.getElementById('uploadArea');
        const imagePreviews = document.getElementById('imagePreviews');
        const qualitySlider = document.getElementById('qualitySlider');
        const qualityValue = document.getElementById('qualityValue');
        const resizeSlider = document.getElementById('resizeSlider');
        const resizeValue = document.getElementById('resizeValue');
        const formatSelect = document.getElementById('formatSelect');
        const optimizeBtn = document.getElementById('optimizeBtn');
        const downloadBtn = document.getElementById('downloadBtn');
        const originalSize = document.getElementById('originalSize');
        const optimizedSize = document.getElementById('optimizedSize');
        const filesProcessed = document.getElementById('filesProcessed');
        const savingsPercent = document.getElementById('savingsPercent');
        const totalSavings = document.getElementById('total-savings');
        const optimizationProgress = document.getElementById('optimizationProgress');
        const progressText = document.getElementById('progressText');
        
        // Application state
        let images = [];
        let optimizedImages = [];
        let originalTotalSize = 0;
        let optimizedTotalSize = 0;
        
        // Event listeners
        browseBtn.addEventListener('click', () => fileInput.click());
        fileInput.addEventListener('change', handleFileSelect);
        uploadArea.addEventListener('click', () => fileInput.click());
        uploadArea.addEventListener('dragover', handleDragOver);
        uploadArea.addEventListener('drop', handleDrop);
        qualitySlider.addEventListener('input', updateQualityValue);
        resizeSlider.addEventListener('input', updateResizeValue);
        optimizeBtn.addEventListener('click', optimizeAllImages);
        downloadBtn.addEventListener('click', downloadAllOptimized);
        
        // Update quality value display
        function updateQualityValue() {
            qualityValue.textContent = qualitySlider.value;
        }
        
        // Update resize value display
        function updateResizeValue() {
            resizeValue.textContent = resizeSlider.value;
        }
        
        // Handle file selection
        function handleFileSelect(e) {
            const files = e.target.files;
            processFiles(files);
        }
        
        // Handle drag over
        function handleDragOver(e) {
            e.preventDefault();
            uploadArea.classList.add('dragover');
        }
        
        // Handle drop
        function handleDrop(e) {
            e.preventDefault();
            uploadArea.classList.remove('dragover');
            const files = e.dataTransfer.files;
            processFiles(files);
        }
        
        // Process selected files
        function processFiles(files) {
            if (!files.length) return;
            
            // Reset state
            images = [];
            optimizedImages = [];
            originalTotalSize = 0;
            optimizedTotalSize = 0;
            imagePreviews.innerHTML = '';
            
            // Process each file
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                
                // Check if it's an image
                if (!file.type.match('image.*')) continue;
                
                const reader = new FileReader();
                
                reader.onload = function(e) {
                    const img = new Image();
                    
                    img.onload = function() {
                        // Calculate original size in KB
                        const sizeKB = (file.size / 1024).toFixed(2);
                        originalTotalSize += parseFloat(sizeKB);
                        
                        // Create image object
                        const imageObj = {
                            id: `img-${Date.now()}-${i}`,
                            name: file.name,
                            originalSrc: e.target.result,
                            originalSize: sizeKB,
                            width: img.width,
                            height: img.height,
                            type: file.type,
                            file: file
                        };
                        
                        images.push(imageObj);
                        
                        // Display image preview
                        displayImagePreview(imageObj);
                        
                        // Update UI
                        updateResultsDisplay();
                    };
                    
                    img.src = e.target.result;
                };
                
                reader.readAsDataURL(file);
            }
            
            // Enable optimize button if we have images
            if (images.length > 0) {
                optimizeBtn.disabled = false;
                progressText.textContent = `Ready to optimize ${images.length} image(s)`;
            }
        }
        
        // Display image preview
        function displayImagePreview(imageObj) {
            const col = document.createElement('div');
            col.className = 'col-md-6 col-lg-4';
            
            col.innerHTML = `
                <div class="image-card">
                    <div class="image-preview">
                        <img src="${imageObj.originalSrc}" alt="${imageObj.name}" id="${imageObj.id}">
                    </div>
                    <div class="p-3">
                        <h6 class="text-truncate">${imageObj.name}</h6>
                        <div class="d-flex justify-content-between">
                            <span class="badge bg-secondary size-badge">${imageObj.originalSize} KB</span>
                            <span class="badge bg-light text-dark size-badge">${imageObj.width}×${imageObj.height}</span>
                        </div>
                        <div class="mt-2" id="optimized-info-${imageObj.id}">
                            <span class="badge bg-light text-dark size-badge">Not optimized yet</span>
                        </div>
                    </div>
                </div>
            `;
            
            imagePreviews.appendChild(col);
        }
        
        // Optimize all images
        function optimizeAllImages() {
            if (images.length === 0) return;
            
            // Reset optimized images
            optimizedImages = [];
            optimizedTotalSize = 0;
            
            // Update UI
            optimizeBtn.disabled = true;
            optimizeBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Optimizing...';
            progressText.textContent = 'Starting optimization...';
            optimizationProgress.style.width = '0%';
            
            // Process each image
            let processed = 0;
            
            images.forEach((imageObj, index) => {
                setTimeout(() => {
                    const optimized = optimizeSingleImage(imageObj);
                    optimizedImages.push(optimized);
                    processed++;
                    
                    // Update progress
                    const progressPercent = Math.round((processed / images.length) * 100);
                    optimizationProgress.style.width = `${progressPercent}%`;
                    progressText.textContent = `Optimized ${processed} of ${images.length} images`;
                    
                    // Update image preview with optimized info
                    updateImagePreview(optimized);
                    
                    // If all images processed
                    if (processed === images.length) {
                        optimizeBtn.disabled = false;
                        optimizeBtn.innerHTML = '<i class="fas fa-bolt"></i> Re-optimize All Images';
                        progressText.textContent = 'Optimization complete!';
                        downloadBtn.disabled = false;
                        
                        // Update results
                        updateResultsDisplay();
                    }
                }, index * 100); // Stagger processing for visual effect
            });
        }
        
        // Optimize a single image
        function optimizeSingleImage(imageObj) {
            // Get optimization settings
            const quality = parseInt(qualitySlider.value) / 100;
            const resize = parseInt(resizeSlider.value) / 100;
            const format = formatSelect.value;
            
            // Create a canvas to manipulate the image
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Create an image element
            const img = new Image();
            img.src = imageObj.originalSrc;
            
            // Calculate new dimensions
            const newWidth = Math.round(imageObj.width * resize);
            const newHeight = Math.round(imageObj.height * resize);
            
            // Set canvas dimensions
            canvas.width = newWidth;
            canvas.height = newHeight;
            
            // Draw image to canvas with new dimensions
            ctx.drawImage(img, 0, 0, newWidth, newHeight);
            
            // Determine output format
            let outputFormat = format === 'original' ? imageObj.type : `image/${format}`;
            let mimeType;
            
            if (outputFormat === 'image/jpeg' || outputFormat.includes('jpeg')) {
                mimeType = 'image/jpeg';
            } else if (outputFormat === 'image/png' || outputFormat.includes('png')) {
                mimeType = 'image/png';
            } else if (outputFormat === 'image/webp' || outputFormat.includes('webp')) {
                mimeType = 'image/webp';
            } else {
                mimeType = imageObj.type;
            }
            
            // Convert to data URL with specified quality
            let dataUrl;
            if (mimeType === 'image/jpeg' || mimeType === 'image/webp') {
                dataUrl = canvas.toDataURL(mimeType, quality);
            } else {
                dataUrl = canvas.toDataURL(mimeType);
            }
            
            // Calculate optimized size
            const base64Length = dataUrl.length - (dataUrl.indexOf(',') + 1);
            const padding = dataUrl.endsWith('==') ? 2 : dataUrl.endsWith('=') ? 1 : 0;
            const optimizedSizeKB = ((base64Length * 3) / 4 - padding) / 1024;
            
            // Create optimized image object
            return {
                ...imageObj,
                optimizedSrc: dataUrl,
                optimizedSize: optimizedSizeKB.toFixed(2),
                optimizedWidth: newWidth,
                optimizedHeight: newHeight,
                optimizedFormat: mimeType
            };
        }
        
        // Update image preview with optimized info
        function updateImagePreview(optimizedImage) {
            const infoDiv = document.getElementById(`optimized-info-${optimizedImage.id}`);
            if (!infoDiv) return;
            
            const sizeReduction = ((optimizedImage.originalSize - optimizedImage.optimizedSize) / optimizedImage.originalSize * 100).toFixed(1);
            
            infoDiv.innerHTML = `
                <div class="d-flex justify-content-between align-items-center">
                    <span class="badge bg-success size-badge">${optimizedImage.optimizedSize} KB</span>
                    <span class="badge bg-info size-badge">${sizeReduction}% smaller</span>
                </div>
            `;
            
            // Update the image preview with optimized version
            const imgElement = document.getElementById(optimizedImage.id);
            if (imgElement) {
                imgElement.src = optimizedImage.optimizedSrc;
            }
        }
        
        // Update results display
        function updateResultsDisplay() {
            // Calculate optimized total size if we have optimized images
            if (optimizedImages.length > 0) {
                optimizedTotalSize = optimizedImages.reduce((sum, img) => sum + parseFloat(img.optimizedSize), 0);
            }
            
            // Update UI
            originalSize.textContent = `${originalTotalSize.toFixed(2)} KB`;
            optimizedSize.textContent = optimizedImages.length > 0 ? `${optimizedTotalSize.toFixed(2)} KB` : '0 KB';
            filesProcessed.textContent = optimizedImages.length;
            
            // Calculate savings percentage
            let savings = 0;
            if (originalTotalSize > 0 && optimizedImages.length > 0) {
                savings = ((originalTotalSize - optimizedTotalSize) / originalTotalSize * 100).toFixed(1);
            }
            
            savingsPercent.textContent = `${savings}%`;
            totalSavings.textContent = `${savings}%`;
        }
        
        // Download all optimized images
        function downloadAllOptimized() {
            if (optimizedImages.length === 0) return;
            
            optimizedImages.forEach((image, index) => {
                // Create a temporary link element
                const link = document.createElement('a');
                link.href = image.optimizedSrc;
                
                // Create filename
                const nameWithoutExt = image.name.replace(/\.[^/.]+$/, "");
                const extension = image.optimizedFormat.split('/')[1];
                link.download = `${nameWithoutExt}-optimized.${extension}`;
                
                // Trigger download
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                
                // If this is the last image, show a message
                if (index === optimizedImages.length - 1) {
                    setTimeout(() => {
                        alert(`Downloaded ${optimizedImages.length} optimized image(s)`);
                    }, 500);
                }
            });
        }
        
        // Initialize UI
        updateQualityValue();
        updateResizeValue();
        
        // Add some sample instructions
        window.addEventListener('DOMContentLoaded', () => {
            const instructions = `
                <div class="alert alert-info mt-4">
                    <h5><i class="fas fa-info-circle"></i> How to use this tool:</h5>
                    <ol class="mb-0">
                        <li>Upload one or more images using the upload area or browse button</li>
                        <li>Adjust quality and resize sliders to your preference</li>
                        <li>Select output format (WebP is recommended for best compression)</li>
                        <li>Click "Optimize All Images" to process your images</li>
                        <li>Download the optimized versions using the download button</li>
                    </ol>
                </div>
            `;
            
            // Insert instructions after the header
            document.querySelector('.header-card').insertAdjacentHTML('afterend', instructions);
        });