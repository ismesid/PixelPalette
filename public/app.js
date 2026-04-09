document.addEventListener("DOMContentLoaded", function () {
    const startBtn = document.getElementById("start-btn");
    const pageHome = document.getElementById("page-home");
    const pageSelect = document.getElementById("page-select");
    const pageCanvas = document.getElementById("page-canvas");
    const mainCanvas = document.getElementById("main-canvas");
    const modal = document.getElementById("custom-modal");

    const zoomSidebar = document.getElementById("zoom-sidebar");
    const zoomSlider = zoomSidebar.querySelector(".zoom-slider");
    const zoomText = zoomSidebar.querySelector(".zoom-text");

    const layersList = document.getElementById("layers-list");
    const addLayerBtn = document.getElementById("layers-add-btn");

    const layerPanel = document.getElementById("layer-panel");
    const layerOpacityInput = document.getElementById("layer-opacity");
    const layerOpacityText = document.getElementById("layer-opacity-text");
    const colorBtns = document.querySelectorAll(".color-btn");

    const brushPanel = document.getElementById("brush-panel");
    const brushPanelTitle = document.getElementById("brush-panel-title");
    const brushColorPicker = document.getElementById("brush-color-picker");
    const brushSizeLabel = document.getElementById("brush-size-label");
    const brushSizeInput = document.getElementById("brush-size");
    const brushSizeText = document.getElementById("brush-size-text");
    const brushColorBtns = document.querySelectorAll(".brush-color-btn");
    const eraserToggleRow = document.getElementById("eraser-toggle-row");
    const eraserPreserveBgToggle = document.getElementById("eraser-preserve-bg-toggle");

    const watercolorPanel = document.getElementById("watercolor-panel");
    const watercolorColorBtns = document.querySelectorAll(".watercolor-color-btn");
    const watercolorSizeInput = document.getElementById("watercolor-size");
    const watercolorSizeText = document.getElementById("watercolor-size-text");
    const watercolorOpacityInput = document.getElementById("watercolor-opacity");
    const watercolorOpacityText = document.getElementById("watercolor-opacity-text");
    const watercolorFlowInput = document.getElementById("watercolor-flow");
    const watercolorFlowText = document.getElementById("watercolor-flow-text");
    const watercolorWetnessInput = document.getElementById("watercolor-wetness");
    const watercolorWetnessText = document.getElementById("watercolor-wetness-text");

    const bucketPanel = document.getElementById("bucket-panel");
    const bucketColorBtns = document.querySelectorAll(".bucket-color-btn");
    const bucketToleranceInput = document.getElementById("bucket-tolerance");
    const bucketToleranceText = document.getElementById("bucket-tolerance-text");

    const textPanel = document.getElementById("text-panel");
    const textFontSelect = document.getElementById("text-font");
    const textSizeInput = document.getElementById("text-size");
    const textSizeText = document.getElementById("text-size-text");

    const shapePanel = document.getElementById("shape-panel");
    const shapeFillBtn = document.getElementById("shape-fill-btn");
    const shapeStrokeBtn = document.getElementById("shape-stroke-btn");
    const shapeStrokeWidthInput = document.getElementById("shape-stroke-width");
    const shapeStrokeWidthText = document.getElementById("shape-stroke-width-text");
    const shapeColorBtns = document.querySelectorAll(".shape-color-btn");

    const toolSelect = document.getElementById("tool-select");
    const toolBrush = document.getElementById("tool-brush");
    const toolWatercolor = document.getElementById("tool-watercolor");
    const toolBucket = document.getElementById("tool-bucket");
    const toolEraser = document.getElementById("tool-eraser");
    const toolText = document.getElementById("tool-text");
    const toolShapeTriangle = document.getElementById("tool-shape-triangle");
    const toolShapeRect = document.getElementById("tool-shape-rect");
    const toolShapeCircle = document.getElementById("tool-shape-circle");
    const toolSave = document.getElementById("tool-save");
    const toolInsertImage = document.getElementById("tool-insert-image");
    const toolIcons = document.querySelectorAll(".tool-icon");

    const globalUndoBtn = document.getElementById("global-undo-btn");
    const globalRedoBtn = document.getElementById("global-redo-btn");
    const globalCleanBtn = document.getElementById("global-clean-btn");

    const imageUploadInput = document.getElementById("image-upload-input");

    const HANDLE_SIZE = 14;
    const ROTATE_HANDLE_OFFSET = 28;
    const MIN_OBJECT_SIZE = 20;

    let canvasState = {
        width: 0,
        height: 0,
        scale: 1
    };

    let toolState = {
        currentTool: "select",
        currentShapeType: null,
        isDrawing: false,
        lastX: 0,
        lastY: 0,
        strokeChanged: false
    };

    let textToolState = {
        fontFamily: "'Montserrat', sans-serif",
        fontSize: 36
    };

    let shapeToolState = {
        mode: "fill",
        strokeWidth: 4,
        color: "#000000"
    };

    let layers = [];
    let activeLayerId = null;
    let layerCounter = 0;
    let draggedLayerId = null;

    let documentHistory = [];
    let documentRedoStack = [];
    let isApplyingSnapshot = false;

    function getActiveLayer() {
        return layers.find(layer => layer.id === activeLayerId) || null;
    }

    function getTopVisibleLayerId() {
        const visibleLayers = layers.filter(layer => layer.isVisible);
        return visibleLayers.length ? visibleLayers[visibleLayers.length - 1].id : null;
    }

    function ensureActiveLayerVisible() {
        const active = getActiveLayer();
        if (active && active.isVisible) return;
        activeLayerId = getTopVisibleLayerId();
    }

    function cloneImageData(imageData) {
        return new ImageData(
            new Uint8ClampedArray(imageData.data),
            imageData.width,
            imageData.height
        );
    }

    function captureLayerImage(layer) {
        return layer.rasterCtx.getImageData(0, 0, canvasState.width, canvasState.height);
    }

    function serializeObject(obj) {
        if (obj.type === "image") {
            return {
                id: obj.id,
                type: obj.type,
                x: obj.x,
                y: obj.y,
                width: obj.width,
                height: obj.height,
                rotation: obj.rotation || 0,
                src: obj.src,
                editable: !!obj.editable
            };
        }

        if (obj.type === "text") {
            return {
                id: obj.id,
                type: obj.type,
                text: obj.text,
                x: obj.x,
                y: obj.y,
                width: obj.width,
                height: obj.height,
                rotation: obj.rotation || 0,
                editable: !!obj.editable,
                fontFamily: obj.fontFamily,
                fontSize: obj.fontSize,
                color: obj.color
            };
        }

        if (obj.type === "shape") {
            return {
                id: obj.id,
                type: obj.type,
                shapeType: obj.shapeType,
                x: obj.x,
                y: obj.y,
                width: obj.width,
                height: obj.height,
                rotation: obj.rotation || 0,
                editable: !!obj.editable,
                color: obj.color,
                shapeMode: obj.shapeMode,
                strokeWidth: obj.strokeWidth
            };
        }

        return structuredClone(obj);
    }

    function syncCanvasOrder() {
        layers.forEach(layer => {
            mainCanvas.appendChild(layer.rasterCanvas);
            mainCanvas.appendChild(layer.objectsCanvas);
        });
    }

    function applyLayerVisibilityToDom(layer) {
        const displayValue = layer.isVisible ? "block" : "none";
        layer.rasterCanvas.style.display = displayValue;
        layer.objectsCanvas.style.display = displayValue;
    }

    function syncCanvasPointerEvents() {
        ensureActiveLayerVisible();

        layers.forEach(layer => {
            applyLayerVisibilityToDom(layer);

            if (!layer.isVisible) {
                layer.rasterCanvas.style.pointerEvents = "none";
                layer.objectsCanvas.style.pointerEvents = "none";
                layer.rasterCanvas.style.cursor = "default";
                layer.objectsCanvas.style.cursor = "default";
                return;
            }

            const isActive = layer.id === activeLayerId;
            const rasterTools = ["brush", "eraser", "watercolor", "bucket"];

            if (isActive && rasterTools.includes(toolState.currentTool)) {
                layer.rasterCanvas.style.pointerEvents = "auto";
                layer.objectsCanvas.style.pointerEvents = "none";
                layer.rasterCanvas.style.cursor = toolState.currentTool === "bucket" ? "pointer" : "crosshair";
                layer.objectsCanvas.style.cursor = "default";
            } else if (
                isActive &&
                (toolState.currentTool === "select" ||
                 toolState.currentTool === "text" ||
                 toolState.currentTool === "shape")
            ) {
                layer.rasterCanvas.style.pointerEvents = "none";
                layer.objectsCanvas.style.pointerEvents = "auto";
                layer.rasterCanvas.style.cursor = "default";
                layer.objectsCanvas.style.cursor = "default";
            } else {
                layer.rasterCanvas.style.pointerEvents = "none";
                layer.objectsCanvas.style.pointerEvents = "none";
                layer.rasterCanvas.style.cursor = "default";
                layer.objectsCanvas.style.cursor = "default";
            }

            layer.rasterCanvas.style.opacity = String(layer.opacity);
            layer.objectsCanvas.style.opacity = String(layer.opacity);
        });
    }

    function updateHistoryButtons() {
        globalUndoBtn.disabled = documentHistory.length <= 1;
        globalRedoBtn.disabled = documentRedoStack.length === 0;
        globalCleanBtn.disabled = !getActiveLayer();
    }

    function syncColorSelection(color) {
        colorBtns.forEach(btn => {
            btn.classList.remove("selected");
            if (btn.dataset.color === color) btn.classList.add("selected");
        });
    }

    function syncBrushColorSelection(color) {
        brushColorBtns.forEach(btn => {
            btn.classList.remove("selected");
            if (btn.dataset.color === color) btn.classList.add("selected");
        });
    }

    function syncWatercolorColorSelection(color) {
        watercolorColorBtns.forEach(btn => {
            btn.classList.remove("selected");
            if (btn.dataset.color === color) btn.classList.add("selected");
        });
    }

    function syncBucketColorSelection(color) {
        bucketColorBtns.forEach(btn => {
            btn.classList.remove("selected");
            if (btn.dataset.color === color) btn.classList.add("selected");
        });
    }

    function syncShapeColorSelection(color) {
        shapeColorBtns.forEach(btn => {
            btn.classList.remove("selected");
            if (btn.dataset.color === color) btn.classList.add("selected");
        });
    }

    function syncShapePanel() {
        shapeFillBtn.classList.toggle("active", shapeToolState.mode === "fill");
        shapeStrokeBtn.classList.toggle("active", shapeToolState.mode === "stroke");
        shapeStrokeWidthInput.value = shapeToolState.strokeWidth;
        shapeStrokeWidthText.innerText = `${shapeToolState.strokeWidth}px`;
        syncShapeColorSelection(shapeToolState.color);
    }

    function syncWatercolorPanel() {
        const active = getActiveLayer();
        if (!active) return;
        watercolorSizeInput.value = active.waterSize;
        watercolorSizeText.innerText = `${active.waterSize}px`;
        watercolorOpacityInput.value = Math.round(active.waterOpacity * 100);
        watercolorOpacityText.innerText = `${Math.round(active.waterOpacity * 100)}%`;
        watercolorFlowInput.value = Math.round(active.waterFlow * 100);
        watercolorFlowText.innerText = `${Math.round(active.waterFlow * 100)}%`;
        watercolorWetnessInput.value = Math.round(active.waterWetness * 100);
        watercolorWetnessText.innerText = `${Math.round(active.waterWetness * 100)}%`;
        syncWatercolorColorSelection(active.waterColor);
    }

    function syncBucketPanel() {
        const active = getActiveLayer();
        if (!active) return;
        bucketToleranceInput.value = active.bucketTolerance;
        bucketToleranceText.innerText = `${active.bucketTolerance}`;
        syncBucketColorSelection(active.bucketColor);
    }

    function syncPanelsFromActiveLayer() {
        const active = getActiveLayer();
        if (!active) return;

        layerOpacityInput.value = Math.round(active.opacity * 100);
        layerOpacityText.innerText = `${Math.round(active.opacity * 100)}%`;
        syncColorSelection(active.backgroundColor);

        brushSizeInput.value = active.brushSize;
        brushSizeText.innerText = `${active.brushSize}px`;
        syncBrushColorSelection(active.brushColor);

        eraserPreserveBgToggle.checked = !!active.eraserPreserveBackground;

        syncWatercolorPanel();
        syncBucketPanel();
    }

    function closeLayerPanel() { layerPanel.classList.add("hidden"); }
    function closeBrushPanel() { brushPanel.classList.add("hidden"); }
    function closeWatercolorPanel() { watercolorPanel.classList.add("hidden"); }
    function closeBucketPanel() { bucketPanel.classList.add("hidden"); }
    function closeTextPanel() { textPanel.classList.add("hidden"); }
    function closeShapePanel() { shapePanel.classList.add("hidden"); }

    function updateBrushPanelMode() {
        const active = getActiveLayer();
        if (toolState.currentTool === "eraser") {
            brushPanelTitle.innerText = "Eraser";
            brushSizeLabel.innerText = "Eraser Size";
            brushColorPicker.style.display = "none";
            eraserToggleRow.style.display = "flex";
            if (active) eraserPreserveBgToggle.checked = !!active.eraserPreserveBackground;
        } else {
            brushPanelTitle.innerText = "Brush Color";
            brushSizeLabel.innerText = "Brush Size";
            brushColorPicker.style.display = "flex";
            eraserToggleRow.style.display = "none";
        }
    }

    function openLayerPanelFor(layerId) {
        const target = layers.find(layer => layer.id === layerId);
        if (!target || !target.isVisible) return;
        activeLayerId = layerId;
        syncPanelsFromActiveLayer();
        layerPanel.classList.remove("hidden");
        syncCanvasPointerEvents();
        renderLayers();
        updateHistoryButtons();
    }

    function openBrushPanelFor(layerId) {
        const target = layers.find(layer => layer.id === layerId);
        if (!target || !target.isVisible) return;
        activeLayerId = layerId;
        syncPanelsFromActiveLayer();
        updateBrushPanelMode();
        brushPanel.classList.remove("hidden");
        syncCanvasPointerEvents();
        renderLayers();
        updateHistoryButtons();
    }

    function openWatercolorPanelFor(layerId) {
        const target = layers.find(layer => layer.id === layerId);
        if (!target || !target.isVisible) return;
        activeLayerId = layerId;
        syncWatercolorPanel();
        watercolorPanel.classList.remove("hidden");
        syncCanvasPointerEvents();
        renderLayers();
        updateHistoryButtons();
    }

    function openBucketPanelFor(layerId) {
        const target = layers.find(layer => layer.id === layerId);
        if (!target || !target.isVisible) return;
        activeLayerId = layerId;
        syncBucketPanel();
        bucketPanel.classList.remove("hidden");
        syncCanvasPointerEvents();
        renderLayers();
        updateHistoryButtons();
    }

    function openTextPanelFor(layerId) {
        const target = layers.find(layer => layer.id === layerId);
        if (!target || !target.isVisible) return;
        activeLayerId = layerId;
        textFontSelect.value = textToolState.fontFamily;
        textSizeInput.value = textToolState.fontSize;
        textSizeText.innerText = `${textToolState.fontSize}px`;
        textPanel.classList.remove("hidden");
        syncCanvasPointerEvents();
        renderLayers();
        updateHistoryButtons();
    }

    function openShapePanelFor(layerId) {
        const target = layers.find(layer => layer.id === layerId);
        if (!target || !target.isVisible) return;
        activeLayerId = layerId;
        syncShapePanel();
        shapePanel.classList.remove("hidden");
        syncCanvasPointerEvents();
        renderLayers();
        updateHistoryButtons();
    }

    function setActiveTool(toolName, options = {}) {
        toolState.currentTool = toolName;
        toolState.currentShapeType = options.shapeType || null;
        toolIcons.forEach(icon => icon.classList.remove("active"));

        if (toolName === "select") {
            toolSelect.classList.add("active");
            closeBrushPanel();
            closeWatercolorPanel();
            closeBucketPanel();
            closeTextPanel();
            closeShapePanel();
        } else if (toolName === "brush") {
            toolBrush.classList.add("active");
            const active = getActiveLayer();
            if (active && active.isVisible) {
                finalizeEditableObjects(active);
                closeWatercolorPanel();
                closeBucketPanel();
                closeTextPanel();
                closeShapePanel();
                openBrushPanelFor(active.id);
            }
        } else if (toolName === "watercolor") {
            toolWatercolor.classList.add("active");
            const active = getActiveLayer();
            if (active && active.isVisible) {
                finalizeEditableObjects(active);
                closeBrushPanel();
                closeBucketPanel();
                closeTextPanel();
                closeShapePanel();
                openWatercolorPanelFor(active.id);
            }
        } else if (toolName === "bucket") {
            toolBucket.classList.add("active");
            const active = getActiveLayer();
            if (active && active.isVisible) {
                finalizeEditableObjects(active);
                closeBrushPanel();
                closeWatercolorPanel();
                closeTextPanel();
                closeShapePanel();
                openBucketPanelFor(active.id);
            }
        } else if (toolName === "eraser") {
            toolEraser.classList.add("active");
            const active = getActiveLayer();
            if (active && active.isVisible) {
                finalizeEditableObjects(active);
                closeWatercolorPanel();
                closeBucketPanel();
                closeTextPanel();
                closeShapePanel();
                openBrushPanelFor(active.id);
            }
        } else if (toolName === "text") {
            toolText.classList.add("active");
            const active = getActiveLayer();
            if (active && active.isVisible) {
                finalizeEditableObjects(active);
                closeBrushPanel();
                closeWatercolorPanel();
                closeBucketPanel();
                closeShapePanel();
                openTextPanelFor(active.id);
            }
        } else if (toolName === "shape") {
            if (options.shapeType === "triangle") toolShapeTriangle.classList.add("active");
            if (options.shapeType === "rect") toolShapeRect.classList.add("active");
            if (options.shapeType === "circle") toolShapeCircle.classList.add("active");
            const active = getActiveLayer();
            if (active && active.isVisible) {
                finalizeEditableObjects(active);
                closeBrushPanel();
                closeWatercolorPanel();
                closeBucketPanel();
                closeTextPanel();
                openShapePanelFor(active.id);
            }
        }

        syncCanvasPointerEvents();
        redrawAllObjectLayers();
    }

    function measureTextBox(text, fontSize, fontFamily) {
        const tempCanvas = document.createElement("canvas");
        const tempCtx = tempCanvas.getContext("2d");
        tempCtx.font = `${fontSize}px ${fontFamily}`;
        const metrics = tempCtx.measureText(text || "Text");
        return {
            width: Math.max(metrics.width + 16, 40),
            height: Math.max(fontSize * 1.4, 24)
        };
    }

    function createCanvasLayer(initialState = null) {
        const assignedId = initialState?.id ?? (layerCounter + 1);
        layerCounter = Math.max(layerCounter, assignedId);

        const rasterCanvas = document.createElement("canvas");
        rasterCanvas.width = canvasState.width;
        rasterCanvas.height = canvasState.height;
        rasterCanvas.className = "layer-canvas";
        rasterCanvas.style.opacity = String(initialState?.opacity ?? 1);

        const objectsCanvas = document.createElement("canvas");
        objectsCanvas.width = canvasState.width;
        objectsCanvas.height = canvasState.height;
        objectsCanvas.className = "layer-canvas";
        objectsCanvas.style.opacity = String(initialState?.opacity ?? 1);

        const rasterCtx = rasterCanvas.getContext("2d");
        const objectsCtx = objectsCanvas.getContext("2d");

        const layer = {
            id: assignedId,
            name: initialState?.name ?? `Layer ${assignedId}`,
            rasterCanvas,
            rasterCtx,
            objectsCanvas,
            objectsCtx,
            opacity: initialState?.opacity ?? 1,
            isVisible: initialState?.isVisible ?? true,
            backgroundColor: initialState?.backgroundColor ?? "#ffffff",
            brushColor: initialState?.brushColor ?? "#000000",
            brushSize: initialState?.brushSize ?? 5,
            eraserPreserveBackground: initialState?.eraserPreserveBackground ?? false,
            waterColor: initialState?.waterColor ?? "#000000",
            waterSize: initialState?.waterSize ?? 20,
            waterOpacity: initialState?.waterOpacity ?? 0.25,
            waterFlow: initialState?.waterFlow ?? 0.5,
            waterWetness: initialState?.waterWetness ?? 0.55,
            bucketColor: initialState?.bucketColor ?? "#000000",
            bucketTolerance: initialState?.bucketTolerance ?? 24,
            objects: structuredClone(initialState?.objects ?? []),
            selectedObjectId: initialState?.selectedObjectId ?? null,
            objectInteraction: null,
            shapeDrawing: null
        };

        rasterCtx.fillStyle = layer.backgroundColor;
        rasterCtx.fillRect(0, 0, rasterCanvas.width, rasterCanvas.height);

        applyLayerVisibilityToDom(layer);

        rasterCanvas.addEventListener("pointerdown", startDrawing);
        rasterCanvas.addEventListener("pointermove", draw);
        rasterCanvas.addEventListener("pointerup", endDrawing);
        rasterCanvas.addEventListener("pointerleave", endDrawing);
        rasterCanvas.addEventListener("pointercancel", endDrawing);

        objectsCanvas.addEventListener("pointerdown", handleObjectsPointerDown);
        objectsCanvas.addEventListener("pointermove", handleObjectsPointerMove);
        objectsCanvas.addEventListener("pointerup", handleObjectsPointerUp);
        objectsCanvas.addEventListener("pointerleave", handleObjectsPointerUp);
        objectsCanvas.addEventListener("pointercancel", handleObjectsPointerUp);

        mainCanvas.appendChild(rasterCanvas);
        mainCanvas.appendChild(objectsCanvas);
        return layer;
    }

    async function reviveLayerObjects(layer) {
        const revived = [];

        for (const obj of layer.objects) {
            if (obj.type === "image" && obj.src) {
                const img = new Image();
                img.src = obj.src;
                await new Promise(resolve => {
                    img.onload = resolve;
                    img.onerror = resolve;
                });
                revived.push({ ...obj, imageElement: img });
            } else {
                revived.push(obj);
            }
        }

        layer.objects = revived;
        redrawLayerObjects(layer);
    }

    function buildDocumentSnapshot() {
        return {
            canvasState: {
                width: canvasState.width,
                height: canvasState.height,
                scale: canvasState.scale
            },
            activeLayerId,
            layerCounter,
            layers: layers.map(layer => ({
                id: layer.id,
                name: layer.name,
                opacity: layer.opacity,
                isVisible: layer.isVisible,
                backgroundColor: layer.backgroundColor,
                brushColor: layer.brushColor,
                brushSize: layer.brushSize,
                eraserPreserveBackground: layer.eraserPreserveBackground,
                waterColor: layer.waterColor,
                waterSize: layer.waterSize,
                waterOpacity: layer.waterOpacity,
                waterFlow: layer.waterFlow,
                waterWetness: layer.waterWetness,
                bucketColor: layer.bucketColor,
                bucketTolerance: layer.bucketTolerance,
                objects: layer.objects.map(serializeObject),
                selectedObjectId: layer.selectedObjectId ?? null,
                rasterImageData: cloneImageData(captureLayerImage(layer))
            }))
        };
    }

    function commitDocumentHistory() {
        if (isApplyingSnapshot) return;
        documentHistory.push(buildDocumentSnapshot());
        documentRedoStack = [];
        updateHistoryButtons();
    }

    async function applyLayerState(layer, layerState) {
        layer.name = layerState.name;
        layer.opacity = layerState.opacity;
        layer.isVisible = layerState.isVisible ?? true;
        layer.backgroundColor = layerState.backgroundColor;
        layer.brushColor = layerState.brushColor;
        layer.brushSize = layerState.brushSize;
        layer.eraserPreserveBackground = layerState.eraserPreserveBackground ?? false;
        layer.waterColor = layerState.waterColor ?? "#000000";
        layer.waterSize = layerState.waterSize ?? 20;
        layer.waterOpacity = layerState.waterOpacity ?? 0.25;
        layer.waterFlow = layerState.waterFlow ?? 0.5;
        layer.waterWetness = layerState.waterWetness ?? 0.55;
        layer.bucketColor = layerState.bucketColor ?? "#000000";
        layer.bucketTolerance = layerState.bucketTolerance ?? 24;
        layer.objects = structuredClone(layerState.objects ?? []);
        layer.selectedObjectId = layerState.selectedObjectId ?? null;
        layer.objectInteraction = null;
        layer.shapeDrawing = null;

        if (layer.rasterCanvas.width !== canvasState.width || layer.rasterCanvas.height !== canvasState.height) {
            layer.rasterCanvas.width = canvasState.width;
            layer.rasterCanvas.height = canvasState.height;
        }
        if (layer.objectsCanvas.width !== canvasState.width || layer.objectsCanvas.height !== canvasState.height) {
            layer.objectsCanvas.width = canvasState.width;
            layer.objectsCanvas.height = canvasState.height;
        }

        layer.rasterCanvas.style.opacity = String(layer.opacity);
        layer.objectsCanvas.style.opacity = String(layer.opacity);
        applyLayerVisibilityToDom(layer);
        layer.rasterCtx.putImageData(cloneImageData(layerState.rasterImageData), 0, 0);

        await reviveLayerObjects(layer);
    }

    async function applySnapshot(snapshot) {
        if (!snapshot) return;

        isApplyingSnapshot = true;

        canvasState.width = snapshot.canvasState.width;
        canvasState.height = snapshot.canvasState.height;
        canvasState.scale = snapshot.canvasState.scale;
        activeLayerId = snapshot.activeLayerId;
        layerCounter = snapshot.layerCounter;

        mainCanvas.style.width = `${canvasState.width}px`;
        mainCanvas.style.height = `${canvasState.height}px`;
        mainCanvas.style.transform = `scale(${canvasState.scale})`;

        if (canvasState.scale > 1) {
            const extraW = (canvasState.width * (canvasState.scale - 1)) / 2;
            const extraH = (canvasState.height * (canvasState.scale - 1)) / 2;
            mainCanvas.style.margin = `${extraH}px ${extraW}px`;
        } else {
            mainCanvas.style.margin = "0";
        }

        const existingMap = new Map(layers.map(layer => [layer.id, layer]));
        const nextLayers = [];

        for (const layerState of snapshot.layers) {
            let layer = existingMap.get(layerState.id);
            if (!layer) layer = createCanvasLayer(layerState);
            await applyLayerState(layer, layerState);
            nextLayers.push(layer);
            existingMap.delete(layerState.id);
        }

        existingMap.forEach(layer => {
            if (layer.rasterCanvas.parentNode === mainCanvas) mainCanvas.removeChild(layer.rasterCanvas);
            if (layer.objectsCanvas.parentNode === mainCanvas) mainCanvas.removeChild(layer.objectsCanvas);
        });

        layers = nextLayers;
        ensureActiveLayerVisible();
        syncCanvasOrder();
        syncCanvasPointerEvents();
        syncPanelsFromActiveLayer();
        updateBrushPanelMode();
        renderLayers();
        updateHistoryButtons();

        zoomSlider.value = Math.round(canvasState.scale * 100);
        zoomText.innerText = `${Math.round(canvasState.scale * 100)}%`;

        isApplyingSnapshot = false;
    }

    async function performUndo() {
        if (documentHistory.length <= 1) return;
        const current = documentHistory.pop();
        documentRedoStack.push(current);
        await applySnapshot(documentHistory[documentHistory.length - 1]);
    }

    async function performRedo() {
        if (documentRedoStack.length === 0) return;
        const next = documentRedoStack.pop();
        documentHistory.push(next);
        await applySnapshot(next);
    }

    function clearActiveLayerContent() {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;

        layer.objects = [];
        layer.selectedObjectId = null;
        layer.objectInteraction = null;
        layer.shapeDrawing = null;

        layer.rasterCtx.globalCompositeOperation = "source-over";
        layer.rasterCtx.clearRect(0, 0, canvasState.width, canvasState.height);
        layer.rasterCtx.fillStyle = layer.backgroundColor;
        layer.rasterCtx.fillRect(0, 0, canvasState.width, canvasState.height);

        layer.objectsCtx.clearRect(0, 0, canvasState.width, canvasState.height);
    }

    function performClean() {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;
        clearActiveLayerContent();
        commitDocumentHistory();
    }

    function drawTextObjectOnCtx(ctx, obj) {
        ctx.save();
        ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
        ctx.rotate((obj.rotation || 0) * Math.PI / 180);
        ctx.fillStyle = obj.color;
        ctx.font = `${obj.fontSize}px ${obj.fontFamily}`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(obj.text, 0, 0);
        ctx.restore();
    }

    function drawShapePath(ctx, obj) {
        const w = obj.width;
        const h = obj.height;
        ctx.beginPath();

        if (obj.shapeType === "rect") {
            ctx.rect(-w / 2, -h / 2, w, h);
        } else if (obj.shapeType === "circle") {
            ctx.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2);
        } else if (obj.shapeType === "triangle") {
            ctx.moveTo(0, -h / 2);
            ctx.lineTo(w / 2, h / 2);
            ctx.lineTo(-w / 2, h / 2);
            ctx.closePath();
        }
    }

    function drawShapeObjectOnCtx(ctx, obj) {
        ctx.save();
        ctx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
        ctx.rotate((obj.rotation || 0) * Math.PI / 180);

        drawShapePath(ctx, obj);

        if (obj.shapeMode === "stroke") {
            ctx.strokeStyle = obj.color;
            ctx.lineWidth = obj.strokeWidth || 4;
            ctx.stroke();
        } else {
            ctx.fillStyle = obj.color;
            ctx.fill();
        }

        ctx.restore();
    }

    function mergeAndDownloadPng() {
        if (!layers.length || canvasState.width <= 0 || canvasState.height <= 0) return;

        const active = getActiveLayer();
        if (active && active.isVisible) finalizeEditableObjects(active);

        const exportCanvas = document.createElement("canvas");
        exportCanvas.width = canvasState.width;
        exportCanvas.height = canvasState.height;
        const exportCtx = exportCanvas.getContext("2d");

        exportCtx.clearRect(0, 0, exportCanvas.width, exportCanvas.height);

        layers.forEach(layer => {
            if (!layer.isVisible) return;
            exportCtx.save();
            exportCtx.globalAlpha = layer.opacity;
            exportCtx.drawImage(layer.rasterCanvas, 0, 0);
            exportCtx.drawImage(layer.objectsCanvas, 0, 0);
            exportCtx.restore();
        });

        const dataUrl = exportCanvas.toDataURL("image/png");
        const link = document.createElement("a");
        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        link.href = dataUrl;
        link.download = `pixelpalette-${timestamp}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }

    function finalizeEditableObjects(layer) {
        if (!layer || !layer.isVisible) return;

        const editableObjects = layer.objects.filter(obj => obj.editable);
        if (editableObjects.length === 0) return;

        editableObjects.forEach(obj => {
            if (obj.type === "image") {
                layer.rasterCtx.save();
                layer.rasterCtx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                layer.rasterCtx.rotate((obj.rotation || 0) * Math.PI / 180);
                layer.rasterCtx.drawImage(
                    obj.imageElement,
                    -obj.width / 2,
                    -obj.height / 2,
                    obj.width,
                    obj.height
                );
                layer.rasterCtx.restore();
            } else if (obj.type === "text") {
                drawTextObjectOnCtx(layer.rasterCtx, obj);
            } else if (obj.type === "shape") {
                drawShapeObjectOnCtx(layer.rasterCtx, obj);
            }
        });

        layer.objects = layer.objects.filter(obj => !obj.editable);
        layer.selectedObjectId = null;
        layer.objectInteraction = null;
        layer.shapeDrawing = null;
        redrawLayerObjects(layer);
        commitDocumentHistory();
    }

    function getObjectCenter(obj) {
        return { cx: obj.x + obj.width / 2, cy: obj.y + obj.height / 2 };
    }

    function worldToLocal(px, py, obj) {
        const { cx, cy } = getObjectCenter(obj);
        const angle = -((obj.rotation || 0) * Math.PI / 180);
        const dx = px - cx;
        const dy = py - cy;
        return {
            x: dx * Math.cos(angle) - dy * Math.sin(angle),
            y: dx * Math.sin(angle) + dy * Math.cos(angle)
        };
    }

    function localToWorld(lx, ly, obj) {
        const { cx, cy } = getObjectCenter(obj);
        const angle = (obj.rotation || 0) * Math.PI / 180;
        return {
            x: cx + lx * Math.cos(angle) - ly * Math.sin(angle),
            y: cy + lx * Math.sin(angle) + ly * Math.cos(angle)
        };
    }

    function getObjectHandleWorldPoints(obj) {
        const halfW = obj.width / 2;
        const halfH = obj.height / 2;
        return {
            topLeft: localToWorld(-halfW, -halfH, obj),
            topRight: localToWorld(halfW, -halfH, obj),
            bottomLeft: localToWorld(-halfW, halfH, obj),
            bottomRight: localToWorld(halfW, halfH, obj),
            rotate: localToWorld(0, -halfH - ROTATE_HANDLE_OFFSET, obj)
        };
    }

    function hitTestObject(obj, px, py) {
        const local = worldToLocal(px, py, obj);
        const halfW = obj.width / 2;
        const halfH = obj.height / 2;
        return local.x >= -halfW && local.x <= halfW && local.y >= -halfH && local.y <= halfH;
    }

    function hitTestHandles(obj, px, py) {
        const handles = getObjectHandleWorldPoints(obj);
        for (const [name, point] of Object.entries(handles)) {
            const dx = px - point.x;
            const dy = py - point.y;
            const radius = name === "rotate" ? HANDLE_SIZE : HANDLE_SIZE * 0.9;
            if (dx * dx + dy * dy <= radius * radius) return name;
        }
        return null;
    }

    function drawObjectOutline(ctx, obj) {
        const halfW = obj.width / 2;
        const halfH = obj.height / 2;

        ctx.setLineDash([8, 6]);
        ctx.strokeStyle = "#4d7cff";
        ctx.lineWidth = 2;
        ctx.strokeRect(-halfW, -halfH, obj.width, obj.height);
        ctx.setLineDash([]);

        const corners = [
            { x: -halfW, y: -halfH },
            { x: halfW, y: -halfH },
            { x: -halfW, y: halfH },
            { x: halfW, y: halfH }
        ];

        corners.forEach(corner => {
            ctx.fillStyle = "#ffffff";
            ctx.strokeStyle = "#4d7cff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.rect(corner.x - HANDLE_SIZE / 2, corner.y - HANDLE_SIZE / 2, HANDLE_SIZE, HANDLE_SIZE);
            ctx.fill();
            ctx.stroke();
        });

        ctx.strokeStyle = "#4d7cff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, -halfH);
        ctx.lineTo(0, -halfH - ROTATE_HANDLE_OFFSET);
        ctx.stroke();

        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#4d7cff";
        ctx.beginPath();
        ctx.arc(0, -halfH - ROTATE_HANDLE_OFFSET, HANDLE_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    function redrawLayerObjects(layer) {
        layer.objectsCtx.clearRect(0, 0, canvasState.width, canvasState.height);

        layer.objects.forEach(obj => {
            if (obj.type === "image" && obj.imageElement) {
                layer.objectsCtx.save();
                layer.objectsCtx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                layer.objectsCtx.rotate((obj.rotation || 0) * Math.PI / 180);
                layer.objectsCtx.drawImage(
                    obj.imageElement,
                    -obj.width / 2,
                    -obj.height / 2,
                    obj.width,
                    obj.height
                );
                if (obj.editable && layer.selectedObjectId === obj.id) {
                    drawObjectOutline(layer.objectsCtx, obj);
                }
                layer.objectsCtx.restore();
            } else if (obj.type === "text") {
                drawTextObjectOnCtx(layer.objectsCtx, obj);
                if (obj.editable && layer.selectedObjectId === obj.id) {
                    layer.objectsCtx.save();
                    layer.objectsCtx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                    layer.objectsCtx.rotate((obj.rotation || 0) * Math.PI / 180);
                    drawObjectOutline(layer.objectsCtx, obj);
                    layer.objectsCtx.restore();
                }
            } else if (obj.type === "shape") {
                drawShapeObjectOnCtx(layer.objectsCtx, obj);
                if (obj.editable && layer.selectedObjectId === obj.id) {
                    layer.objectsCtx.save();
                    layer.objectsCtx.translate(obj.x + obj.width / 2, obj.y + obj.height / 2);
                    layer.objectsCtx.rotate((obj.rotation || 0) * Math.PI / 180);
                    drawObjectOutline(layer.objectsCtx, obj);
                    layer.objectsCtx.restore();
                }
            }
        });
    }

    function redrawAllObjectLayers() {
        layers.forEach(redrawLayerObjects);
    }

    function getCanvasPoint(e, canvas) {
        const rect = canvas.getBoundingClientRect();
        const scale = canvasState.scale;
        return {
            x: (e.clientX - rect.left) / scale,
            y: (e.clientY - rect.top) / scale
        };
    }

    function drawPreserveBackgroundStroke(ctx, layer, x1, y1, x2, y2) {
        ctx.save();
        ctx.globalCompositeOperation = "source-over";
        ctx.strokeStyle = layer.backgroundColor;
        ctx.lineWidth = layer.brushSize;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        ctx.restore();
    }

    function hexToRgb(hex) {
        const value = hex.replace("#", "");
        const bigint = parseInt(value, 16);
        return {
            r: (bigint >> 16) & 255,
            g: (bigint >> 8) & 255,
            b: bigint & 255
        };
    }

    function drawWatercolorDab(ctx, x, y, layer) {
        const { r, g, b } = hexToRgb(layer.waterColor);
        const radius = layer.waterSize / 2;
        const dabCount = Math.max(4, Math.round(layer.waterFlow * 10));
        const spread = radius * (0.15 + layer.waterWetness * 0.75);
        const baseAlpha = layer.waterOpacity / dabCount;

        ctx.save();
        ctx.globalCompositeOperation = "source-over";

        for (let i = 0; i < dabCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * spread;
            const dx = Math.cos(angle) * distance;
            const dy = Math.sin(angle) * distance;
            const localRadius = radius * (0.65 + Math.random() * 0.6);

            const grad = ctx.createRadialGradient(
                x + dx, y + dy, 0,
                x + dx, y + dy, localRadius
            );

            grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${baseAlpha * (0.9 + Math.random() * 0.3)})`);
            grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, ${baseAlpha * 0.45})`);
            grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(x + dx, y + dy, localRadius, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    function drawWatercolorStroke(layer, x1, y1, x2, y2) {
        const ctx = layer.rasterCtx;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const distance = Math.hypot(dx, dy);
        const step = Math.max(1, layer.waterSize * (0.22 - layer.waterFlow * 0.12));
        const count = Math.max(1, Math.ceil(distance / step));

        for (let i = 0; i <= count; i++) {
            const t = count === 0 ? 0 : i / count;
            const x = x1 + dx * t;
            const y = y1 + dy * t;
            drawWatercolorDab(ctx, x, y, layer);
        }
    }

    function colorWithinTolerance(data, idx, target, tolerance) {
        return (
            Math.abs(data[idx] - target[0]) <= tolerance &&
            Math.abs(data[idx + 1] - target[1]) <= tolerance &&
            Math.abs(data[idx + 2] - target[2]) <= tolerance &&
            Math.abs(data[idx + 3] - target[3]) <= tolerance
        );
    }

    function floodFillLayer(layer, startX, startY) {
        const ctx = layer.rasterCtx;
        const width = canvasState.width;
        const height = canvasState.height;

        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;

        const x = Math.floor(startX);
        const y = Math.floor(startY);

        if (x < 0 || y < 0 || x >= width || y >= height) return false;

        const startIdx = (y * width + x) * 4;
        const target = [
            data[startIdx],
            data[startIdx + 1],
            data[startIdx + 2],
            data[startIdx + 3]
        ];

        const fillRgb = hexToRgb(layer.bucketColor);
        const fill = [fillRgb.r, fillRgb.g, fillRgb.b, 255];
        const tolerance = layer.bucketTolerance;

        if (
            Math.abs(target[0] - fill[0]) <= tolerance &&
            Math.abs(target[1] - fill[1]) <= tolerance &&
            Math.abs(target[2] - fill[2]) <= tolerance &&
            Math.abs(target[3] - fill[3]) <= tolerance
        ) {
            return false;
        }

        const stack = [[x, y]];

        while (stack.length > 0) {
            const [cx, cy] = stack.pop();
            if (cx < 0 || cy < 0 || cx >= width || cy >= height) continue;

            const idx = (cy * width + cx) * 4;
            if (!colorWithinTolerance(data, idx, target, tolerance)) continue;

            data[idx] = fill[0];
            data[idx + 1] = fill[1];
            data[idx + 2] = fill[2];
            data[idx + 3] = fill[3];

            stack.push([cx + 1, cy]);
            stack.push([cx - 1, cy]);
            stack.push([cx, cy + 1]);
            stack.push([cx, cy - 1]);
        }

        ctx.putImageData(imageData, 0, 0);
        return true;
    }

    function startDrawing(e) {
        if (!["brush", "eraser", "watercolor", "bucket"].includes(toolState.currentTool)) return;

        const active = getActiveLayer();
        if (!active || !active.isVisible || e.currentTarget !== active.rasterCanvas) return;

        toolState.isDrawing = true;
        toolState.strokeChanged = false;

        const point = getCanvasPoint(e, active.rasterCanvas);
        toolState.lastX = point.x;
        toolState.lastY = point.y;

        if (toolState.currentTool === "bucket") {
            const changed = floodFillLayer(active, point.x, point.y);
            if (changed) commitDocumentHistory();
            toolState.isDrawing = false;
            toolState.strokeChanged = false;
            return;
        }

        if (toolState.currentTool === "eraser") {
            if (active.eraserPreserveBackground) {
                drawPreserveBackgroundStroke(active.rasterCtx, active, point.x, point.y, point.x, point.y);
            } else {
                active.rasterCtx.beginPath();
                active.rasterCtx.moveTo(point.x, point.y);
                active.rasterCtx.lineTo(point.x, point.y);
                active.rasterCtx.globalCompositeOperation = "destination-out";
                active.rasterCtx.strokeStyle = "rgba(0,0,0,1)";
                active.rasterCtx.lineWidth = active.brushSize;
                active.rasterCtx.lineCap = "round";
                active.rasterCtx.lineJoin = "round";
                active.rasterCtx.stroke();
            }
        } else if (toolState.currentTool === "watercolor") {
            drawWatercolorStroke(active, point.x, point.y, point.x, point.y);
        } else {
            active.rasterCtx.beginPath();
            active.rasterCtx.moveTo(point.x, point.y);
            active.rasterCtx.lineTo(point.x, point.y);
            active.rasterCtx.globalCompositeOperation = "source-over";
            active.rasterCtx.strokeStyle = active.brushColor;
            active.rasterCtx.lineWidth = active.brushSize;
            active.rasterCtx.lineCap = "round";
            active.rasterCtx.lineJoin = "round";
            active.rasterCtx.stroke();
        }

        toolState.strokeChanged = true;
    }

    function draw(e) {
        if (!toolState.isDrawing) return;
        if (!["brush", "eraser", "watercolor"].includes(toolState.currentTool)) return;

        const active = getActiveLayer();
        if (!active || !active.isVisible || e.currentTarget !== active.rasterCanvas) return;

        const point = getCanvasPoint(e, active.rasterCanvas);

        if (toolState.currentTool === "eraser") {
            if (active.eraserPreserveBackground) {
                drawPreserveBackgroundStroke(active.rasterCtx, active, toolState.lastX, toolState.lastY, point.x, point.y);
            } else {
                active.rasterCtx.beginPath();
                active.rasterCtx.moveTo(toolState.lastX, toolState.lastY);
                active.rasterCtx.lineTo(point.x, point.y);
                active.rasterCtx.globalCompositeOperation = "destination-out";
                active.rasterCtx.strokeStyle = "rgba(0,0,0,1)";
                active.rasterCtx.lineWidth = active.brushSize;
                active.rasterCtx.lineCap = "round";
                active.rasterCtx.lineJoin = "round";
                active.rasterCtx.stroke();
            }
        } else if (toolState.currentTool === "watercolor") {
            drawWatercolorStroke(active, toolState.lastX, toolState.lastY, point.x, point.y);
        } else {
            active.rasterCtx.beginPath();
            active.rasterCtx.moveTo(toolState.lastX, toolState.lastY);
            active.rasterCtx.lineTo(point.x, point.y);
            active.rasterCtx.globalCompositeOperation = "source-over";
            active.rasterCtx.strokeStyle = active.brushColor;
            active.rasterCtx.lineWidth = active.brushSize;
            active.rasterCtx.lineCap = "round";
            active.rasterCtx.lineJoin = "round";
            active.rasterCtx.stroke();
        }

        toolState.lastX = point.x;
        toolState.lastY = point.y;
        toolState.strokeChanged = true;
    }

    function endDrawing() {
        const active = getActiveLayer();
        if (active) active.rasterCtx.globalCompositeOperation = "source-over";

        if (toolState.isDrawing && toolState.strokeChanged) {
            commitDocumentHistory();
        }

        toolState.isDrawing = false;
        toolState.strokeChanged = false;
    }

    async function createTextAtPoint(layer, x, y) {
        if (!layer || !layer.isVisible) return;

        const text = prompt("請輸入文字");
        if (text === null) return;
        const finalText = text.trim();
        if (!finalText) return;

        const fontFamily = textToolState.fontFamily;
        const fontSize = textToolState.fontSize;
        const color = layer.brushColor;

        try {
            if (document.fonts && document.fonts.load) {
                await document.fonts.load(`${fontSize}px ${fontFamily}`);
                await document.fonts.ready;
            }
        } catch (err) {
            console.log("Font load skipped:", err);
        }

        const box = measureTextBox(finalText, fontSize, fontFamily);

        const obj = {
            id: Date.now() + Math.random(),
            type: "text",
            text: finalText,
            x: x - box.width / 2,
            y: y - box.height / 2,
            width: box.width,
            height: box.height,
            rotation: 0,
            editable: true,
            fontFamily,
            fontSize,
            color
        };

        layer.objects.push(obj);
        layer.selectedObjectId = obj.id;
        layer.objectInteraction = null;
        redrawLayerObjects(layer);
        commitDocumentHistory();
    }

    function beginShapeDrawing(layer, x, y) {
        if (!layer || !layer.isVisible) return;

        const obj = {
            id: Date.now() + Math.random(),
            type: "shape",
            shapeType: toolState.currentShapeType,
            x,
            y,
            width: MIN_OBJECT_SIZE,
            height: MIN_OBJECT_SIZE,
            rotation: 0,
            editable: true,
            color: shapeToolState.color,
            shapeMode: shapeToolState.mode,
            strokeWidth: shapeToolState.strokeWidth
        };

        layer.objects.push(obj);
        layer.selectedObjectId = obj.id;
        layer.shapeDrawing = {
            objectId: obj.id,
            startX: x,
            startY: y
        };
        redrawLayerObjects(layer);
    }

    function updateShapeDrawing(layer, x, y) {
        if (!layer.shapeDrawing || !layer.isVisible) return;
        const obj = layer.objects.find(o => o.id === layer.shapeDrawing.objectId);
        if (!obj) return;

        const startX = layer.shapeDrawing.startX;
        const startY = layer.shapeDrawing.startY;

        const left = Math.min(startX, x);
        const top = Math.min(startY, y);
        const width = Math.max(Math.abs(x - startX), MIN_OBJECT_SIZE);
        const height = Math.max(Math.abs(y - startY), MIN_OBJECT_SIZE);

        obj.x = left;
        obj.y = top;
        obj.width = width;
        obj.height = height;

        redrawLayerObjects(layer);
    }

    function finishShapeDrawing(layer) {
        if (!layer.shapeDrawing) return;
        layer.objectInteraction = null;
        layer.shapeDrawing = null;
        redrawLayerObjects(layer);
        commitDocumentHistory();
        setActiveTool("select");
    }

    async function handleObjectsPointerDown(e) {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible || e.currentTarget !== layer.objectsCanvas) return;

        const point = getCanvasPoint(e, layer.objectsCanvas);

        if (toolState.currentTool === "shape" && toolState.currentShapeType) {
            finalizeEditableObjects(layer);
            beginShapeDrawing(layer, point.x, point.y);
            return;
        }

        if (toolState.currentTool !== "select" && toolState.currentTool !== "text") return;

        const editableObjects = layer.objects.filter(obj => obj.editable);
        const target = editableObjects[editableObjects.length - 1] || null;

        if (!target) {
            if (toolState.currentTool === "text") {
                await createTextAtPoint(layer, point.x, point.y);
            }
            return;
        }

        const handle = hitTestHandles(target, point.x, point.y);

        if (handle) {
            layer.selectedObjectId = target.id;

            if (handle === "rotate") {
                const center = getObjectCenter(target);
                layer.objectInteraction = {
                    mode: "rotate",
                    objectId: target.id,
                    startAngle: Math.atan2(point.y - center.cy, point.x - center.cx),
                    startRotation: target.rotation || 0
                };
            } else {
                const center = getObjectCenter(target);
                const dx = point.x - center.cx;
                const dy = point.y - center.cy;
                layer.objectInteraction = {
                    mode: "scale",
                    objectId: target.id,
                    startDistance: Math.sqrt(dx * dx + dy * dy),
                    startWidth: target.width,
                    startHeight: target.height,
                    centerX: center.cx,
                    centerY: center.cy
                };
            }

            redrawLayerObjects(layer);
            return;
        }

        if (hitTestObject(target, point.x, point.y)) {
            layer.selectedObjectId = target.id;
            layer.objectInteraction = {
                mode: "move",
                objectId: target.id,
                offsetX: point.x - target.x,
                offsetY: point.y - target.y
            };
            redrawLayerObjects(layer);
            return;
        }

        finalizeEditableObjects(layer);
        redrawLayerObjects(layer);

        if (toolState.currentTool === "text") {
            await createTextAtPoint(layer, point.x, point.y);
        }
    }

    function handleObjectsPointerMove(e) {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible || e.currentTarget !== layer.objectsCanvas) return;

        const point = getCanvasPoint(e, layer.objectsCanvas);

        if (toolState.currentTool === "shape" && layer.shapeDrawing) {
            updateShapeDrawing(layer, point.x, point.y);
            return;
        }

        if (!layer.objectInteraction) return;

        const obj = layer.objects.find(o => o.id === layer.objectInteraction.objectId);
        if (!obj) return;

        if (layer.objectInteraction.mode === "move") {
            obj.x = point.x - layer.objectInteraction.offsetX;
            obj.y = point.y - layer.objectInteraction.offsetY;
        } else if (layer.objectInteraction.mode === "scale") {
            const dx = point.x - layer.objectInteraction.centerX;
            const dy = point.y - layer.objectInteraction.centerY;
            const newDistance = Math.sqrt(dx * dx + dy * dy);
            const ratio = Math.max(newDistance / Math.max(layer.objectInteraction.startDistance, 1), 0.1);

            obj.width = Math.max(MIN_OBJECT_SIZE, layer.objectInteraction.startWidth * ratio);
            obj.height = Math.max(MIN_OBJECT_SIZE, layer.objectInteraction.startHeight * ratio);
            obj.x = layer.objectInteraction.centerX - obj.width / 2;
            obj.y = layer.objectInteraction.centerY - obj.height / 2;
        } else if (layer.objectInteraction.mode === "rotate") {
            const center = getObjectCenter(obj);
            const currentAngle = Math.atan2(point.y - center.cy, point.x - center.cx);
            const delta = currentAngle - layer.objectInteraction.startAngle;
            obj.rotation = layer.objectInteraction.startRotation + delta * 180 / Math.PI;
        }

        redrawLayerObjects(layer);
    }

    function handleObjectsPointerUp(e) {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible || e.currentTarget !== layer.objectsCanvas) return;

        if (toolState.currentTool === "shape" && layer.shapeDrawing) {
            finishShapeDrawing(layer);
            return;
        }

        if (layer.objectInteraction) {
            layer.objectInteraction = null;
            redrawLayerObjects(layer);
            commitDocumentHistory();
        }
    }

    function insertImageIntoActiveLayer(file) {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible || !file || !file.type.startsWith("image/")) return;

        finalizeEditableObjects(layer);

        const reader = new FileReader();
        reader.onload = () => {
            const src = reader.result;
            const img = new Image();

            img.onload = () => {
                const maxWidth = canvasState.width * 0.55;
                const maxHeight = canvasState.height * 0.55;
                const scale = Math.min(maxWidth / img.width, maxHeight / img.height, 1);

                const width = img.width * scale;
                const height = img.height * scale;

                const obj = {
                    id: Date.now() + Math.random(),
                    type: "image",
                    src,
                    imageElement: img,
                    x: (canvasState.width - width) / 2,
                    y: (canvasState.height - height) / 2,
                    width,
                    height,
                    rotation: 0,
                    editable: true
                };

                layer.objects.push(obj);
                layer.selectedObjectId = obj.id;
                layer.objectInteraction = null;
                redrawLayerObjects(layer);
                commitDocumentHistory();
                setActiveTool("select");
            };

            img.src = src;
        };
        reader.readAsDataURL(file);
    }

    function toggleLayerVisibility(id) {
        const layer = layers.find(l => l.id === id);
        if (!layer) return;

        layer.isVisible = !layer.isVisible;
        applyLayerVisibilityToDom(layer);

        if (!layer.isVisible && activeLayerId === layer.id) {
            activeLayerId = getTopVisibleLayerId();
            closeLayerPanel();
            closeBrushPanel();
            closeWatercolorPanel();
            closeBucketPanel();
            closeTextPanel();
            closeShapePanel();
            setActiveTool("select");
        }

        syncCanvasPointerEvents();
        renderLayers();
        syncPanelsFromActiveLayer();
        updateBrushPanelMode();
        commitDocumentHistory();
    }

    function deleteLayer(id) {
        if (layers.length <= 1) return;

        const layer = layers.find(l => l.id === id);
        if (!layer) return;

        if (layer.rasterCanvas.parentNode === mainCanvas) mainCanvas.removeChild(layer.rasterCanvas);
        if (layer.objectsCanvas.parentNode === mainCanvas) mainCanvas.removeChild(layer.objectsCanvas);

        layers = layers.filter(l => l.id !== id);

        if (activeLayerId === id) {
            activeLayerId = getTopVisibleLayerId();
        }

        syncCanvasOrder();
        syncCanvasPointerEvents();
        closeLayerPanel();
        renderLayers();
        syncPanelsFromActiveLayer();
        updateBrushPanelMode();
        commitDocumentHistory();
    }

    function renderLayers() {
        layersList.innerHTML = "";

        [...layers].reverse().forEach(layer => {
            const item = document.createElement("div");
            item.className = `layer-item ${layer.id === activeLayerId ? "active" : ""} ${layer.isVisible ? "" : "hidden-layer"}`;
            item.draggable = true;
            item.dataset.layerId = layer.id;

            item.innerHTML = `
                <div class="layer-thumb" data-id="${layer.id}" style="background:${layer.backgroundColor || "#555"}"></div>
                <span class="layer-name">${layer.name}</span>
                <button class="layer-visibility-btn" title="${layer.isVisible ? "Hide layer" : "Show layer"}">${layer.isVisible ? "👁️" : "🚫"}</button>
                <button class="layer-delete-btn">×</button>
            `;

            item.onclick = () => {
                if (!layer.isVisible) return;
                activeLayerId = layer.id;
                syncPanelsFromActiveLayer();
                updateBrushPanelMode();
                syncCanvasPointerEvents();
                renderLayers();
                updateHistoryButtons();
            };

            const thumb = item.querySelector(".layer-thumb");
            thumb.onclick = (e) => {
                e.stopPropagation();
                if (!layer.isVisible) return;
                openLayerPanelFor(layer.id);
            };

            const visibilityBtn = item.querySelector(".layer-visibility-btn");
            visibilityBtn.onclick = (e) => {
                e.stopPropagation();
                toggleLayerVisibility(layer.id);
            };

            const delBtn = item.querySelector(".layer-delete-btn");
            delBtn.onclick = (e) => {
                e.stopPropagation();
                deleteLayer(layer.id);
            };

            item.addEventListener("dragstart", (e) => {
                draggedLayerId = Number(item.dataset.layerId);
                item.style.opacity = "0.4";
                e.dataTransfer.effectAllowed = "move";
                e.dataTransfer.setData("text/plain", String(draggedLayerId));
            });

            item.addEventListener("dragend", () => {
                item.style.opacity = "1";
                draggedLayerId = null;
                document.querySelectorAll(".layer-item").forEach(el => {
                    el.style.borderTop = "";
                    el.style.borderBottom = "";
                });
            });

            item.addEventListener("dragover", (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = "move";
                document.querySelectorAll(".layer-item").forEach(el => {
                    el.style.borderTop = "";
                    el.style.borderBottom = "";
                });

                const rect = item.getBoundingClientRect();
                const offset = e.clientY - rect.top;

                if (offset < rect.height / 2) item.style.borderTop = "2px solid #fff";
                else item.style.borderBottom = "2px solid #fff";
            });

            item.addEventListener("dragleave", () => {
                item.style.borderTop = "";
                item.style.borderBottom = "";
            });

            item.addEventListener("drop", (e) => {
                e.preventDefault();
                item.style.borderTop = "";
                item.style.borderBottom = "";

                const targetId = Number(item.dataset.layerId);
                const droppedId = Number(e.dataTransfer.getData("text/plain")) || draggedLayerId;
                if (!droppedId || droppedId === targetId) return;

                const displayOrder = [...layers].reverse();
                const fromIndex = displayOrder.findIndex(l => l.id === droppedId);
                const toIndex = displayOrder.findIndex(l => l.id === targetId);
                if (fromIndex === -1 || toIndex === -1) return;

                const [moved] = displayOrder.splice(fromIndex, 1);
                displayOrder.splice(toIndex, 0, moved);
                layers = [...displayOrder].reverse();

                syncCanvasOrder();
                syncCanvasPointerEvents();
                renderLayers();
                commitDocumentHistory();
            });

            layersList.appendChild(item);
        });
    }

    function goToCanvas(width, height) {
        canvasState.width = Number(width);
        canvasState.height = Number(height);
        canvasState.scale = 1;

        mainCanvas.innerHTML = "";
        mainCanvas.style.width = `${canvasState.width}px`;
        mainCanvas.style.height = `${canvasState.height}px`;
        mainCanvas.style.transform = "scale(1)";
        mainCanvas.style.margin = "0";

        layers = [];
        activeLayerId = null;
        layerCounter = 0;
        draggedLayerId = null;
        documentHistory = [];
        documentRedoStack = [];
        isApplyingSnapshot = false;

        const firstLayer = createCanvasLayer();
        layers.push(firstLayer);
        activeLayerId = firstLayer.id;

        renderLayers();
        syncCanvasPointerEvents();
        syncPanelsFromActiveLayer();
        updateBrushPanelMode();
        updateHistoryButtons();

        zoomSlider.value = 100;
        zoomText.innerText = "100%";

        pageSelect.classList.remove("active");
        pageCanvas.classList.add("active");

        setActiveTool("select");
        commitDocumentHistory();
    }

    startBtn.onclick = () => {
        pageHome.classList.remove("active");
        pageSelect.classList.add("active");
    };

    document.querySelectorAll(".card:not(#custom-card)").forEach(card => {
        card.onclick = () => goToCanvas(card.dataset.width, card.dataset.height);
    });

    document.getElementById("custom-card").onclick = () => {
        modal.classList.add("show");
    };

    document.getElementById("modal-cancel").onclick = () => {
        modal.classList.remove("show");
    };

    document.getElementById("modal-confirm").onclick = () => {
        const w = parseInt(document.getElementById("custom-w").value, 10);
        const h = parseInt(document.getElementById("custom-h").value, 10);

        if (w > 0 && h > 0) {
            modal.classList.remove("show");
            goToCanvas(w, h);
        }
    };

    zoomSlider.oninput = (e) => {
        const val = Number(e.target.value);
        const scale = val / 100;

        canvasState.scale = scale;
        zoomText.innerText = `${val}%`;
        mainCanvas.style.transform = `scale(${scale})`;

        if (scale > 1) {
            const extraW = (canvasState.width * (scale - 1)) / 2;
            const extraH = (canvasState.height * (scale - 1)) / 2;
            mainCanvas.style.margin = `${extraH}px ${extraW}px`;
        } else {
            mainCanvas.style.margin = "0";
        }
    };

    toolSelect.onclick = (e) => {
        e.stopPropagation();
        setActiveTool("select");
    };

    toolBrush.onclick = (e) => {
        e.stopPropagation();
        const active = getActiveLayer();
        if (!active) return;
        finalizeEditableObjects(active);
        setActiveTool("brush");
        openBrushPanelFor(active.id);
    };

    toolWatercolor.onclick = (e) => {
        e.stopPropagation();
        const active = getActiveLayer();
        if (!active) return;
        finalizeEditableObjects(active);
        setActiveTool("watercolor");
        openWatercolorPanelFor(active.id);
    };

    toolBucket.onclick = (e) => {
        e.stopPropagation();
        const active = getActiveLayer();
        if (!active) return;
        finalizeEditableObjects(active);
        setActiveTool("bucket");
        openBucketPanelFor(active.id);
    };

    toolEraser.onclick = (e) => {
        e.stopPropagation();
        const active = getActiveLayer();
        if (!active) return;
        finalizeEditableObjects(active);
        setActiveTool("eraser");
        openBrushPanelFor(active.id);
    };

    toolText.onclick = (e) => {
        e.stopPropagation();
        const active = getActiveLayer();
        if (!active) return;
        finalizeEditableObjects(active);
        setActiveTool("text");
        openTextPanelFor(active.id);
    };

    toolShapeTriangle.onclick = (e) => {
        e.stopPropagation();
        const active = getActiveLayer();
        if (!active) return;
        finalizeEditableObjects(active);
        setActiveTool("shape", { shapeType: "triangle" });
    };

    toolShapeRect.onclick = (e) => {
        e.stopPropagation();
        const active = getActiveLayer();
        if (!active) return;
        finalizeEditableObjects(active);
        setActiveTool("shape", { shapeType: "rect" });
    };

    toolShapeCircle.onclick = (e) => {
        e.stopPropagation();
        const active = getActiveLayer();
        if (!active) return;
        finalizeEditableObjects(active);
        setActiveTool("shape", { shapeType: "circle" });
    };

    toolInsertImage.onclick = (e) => {
        e.stopPropagation();
        if (!getActiveLayer()) return;
        imageUploadInput.click();
    };

    toolSave.onclick = (e) => {
        e.stopPropagation();
        mergeAndDownloadPng();
    };

    imageUploadInput.addEventListener("change", (e) => {
        const file = e.target.files?.[0];
        if (file) insertImageIntoActiveLayer(file);
        imageUploadInput.value = "";
    });

    document.addEventListener("paste", (e) => {
        if (!pageCanvas.classList.contains("active")) return;
        if (!getActiveLayer()) return;

        const items = e.clipboardData?.items;
        if (!items) return;

        for (const item of items) {
            if (item.type.startsWith("image/")) {
                const file = item.getAsFile();
                if (file) {
                    insertImageIntoActiveLayer(file);
                    e.preventDefault();
                    break;
                }
            }
        }
    });

    globalUndoBtn.onclick = async (e) => {
        e.stopPropagation();
        await performUndo();
    };

    globalRedoBtn.onclick = async (e) => {
        e.stopPropagation();
        await performRedo();
    };

    globalCleanBtn.onclick = (e) => {
        e.stopPropagation();
        performClean();
    };

    addLayerBtn.onclick = () => {
        const newLayer = createCanvasLayer();
        layers.push(newLayer);
        activeLayerId = newLayer.id;
        syncCanvasOrder();
        syncCanvasPointerEvents();
        renderLayers();
        syncPanelsFromActiveLayer();
        updateBrushPanelMode();
        commitDocumentHistory();
    };

    colorBtns.forEach(btn => {
        btn.onclick = async (e) => {
            e.stopPropagation();
            const layer = getActiveLayer();
            if (!layer || !layer.isVisible) return;

            if (btn.classList.contains("eyedropper")) {
                if (!window.EyeDropper) {
                    alert("你的瀏覽器目前不支援 EyeDropper API。");
                    return;
                }
                try {
                    const eyeDropper = new EyeDropper();
                    const result = await eyeDropper.open();
                    layer.backgroundColor = result.sRGBHex;
                    clearActiveLayerContent();
                    syncColorSelection(layer.backgroundColor);
                    renderLayers();
                    commitDocumentHistory();
                } catch (err) {
                    console.log(err);
                }
                return;
            }

            layer.backgroundColor = btn.dataset.color;
            clearActiveLayerContent();
            syncColorSelection(layer.backgroundColor);
            renderLayers();
            commitDocumentHistory();
        };
    });

    layerOpacityInput.oninput = (e) => {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;

        const val = Number(e.target.value);
        layer.opacity = val / 100;
        layer.rasterCanvas.style.opacity = String(layer.opacity);
        layer.objectsCanvas.style.opacity = String(layer.opacity);
        layerOpacityText.innerText = `${val}%`;
    };

    layerOpacityInput.addEventListener("change", () => {
        commitDocumentHistory();
    });

    brushColorBtns.forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            const layer = getActiveLayer();
            if (!layer || !layer.isVisible) return;
            layer.brushColor = btn.dataset.color;
            syncBrushColorSelection(layer.brushColor);
        };
    });

    watercolorColorBtns.forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            const layer = getActiveLayer();
            if (!layer || !layer.isVisible) return;
            layer.waterColor = btn.dataset.color;
            syncWatercolorColorSelection(layer.waterColor);
        };
    });

    bucketColorBtns.forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            const layer = getActiveLayer();
            if (!layer || !layer.isVisible) return;
            layer.bucketColor = btn.dataset.color;
            syncBucketColorSelection(layer.bucketColor);
        };
    });

    shapeColorBtns.forEach(btn => {
        btn.onclick = (e) => {
            e.stopPropagation();
            shapeToolState.color = btn.dataset.color;
            syncShapeColorSelection(shapeToolState.color);
        };
    });

    brushSizeInput.oninput = (e) => {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;
        layer.brushSize = Number(e.target.value);
        brushSizeText.innerText = `${layer.brushSize}px`;
    };

    watercolorSizeInput.oninput = (e) => {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;
        layer.waterSize = Number(e.target.value);
        watercolorSizeText.innerText = `${layer.waterSize}px`;
    };

    watercolorOpacityInput.oninput = (e) => {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;
        layer.waterOpacity = Number(e.target.value) / 100;
        watercolorOpacityText.innerText = `${Math.round(layer.waterOpacity * 100)}%`;
    };

    watercolorFlowInput.oninput = (e) => {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;
        layer.waterFlow = Number(e.target.value) / 100;
        watercolorFlowText.innerText = `${Math.round(layer.waterFlow * 100)}%`;
    };

    watercolorWetnessInput.oninput = (e) => {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;
        layer.waterWetness = Number(e.target.value) / 100;
        watercolorWetnessText.innerText = `${Math.round(layer.waterWetness * 100)}%`;
    };

    bucketToleranceInput.oninput = (e) => {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;
        layer.bucketTolerance = Number(e.target.value);
        bucketToleranceText.innerText = `${layer.bucketTolerance}`;
    };

    eraserPreserveBgToggle.onchange = (e) => {
        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;
        layer.eraserPreserveBackground = e.target.checked;
    };

    textFontSelect.onchange = async (e) => {
        textToolState.fontFamily = e.target.value;

        try {
            if (document.fonts && document.fonts.load) {
                await document.fonts.load(`${textToolState.fontSize}px ${textToolState.fontFamily}`);
                await document.fonts.ready;
            }
        } catch (err) {
            console.log("Font load skipped:", err);
        }

        const layer = getActiveLayer();
        if (!layer || !layer.isVisible) return;

        layer.objects.forEach(obj => {
            if (obj.type === "text" && obj.editable) {
                obj.fontFamily = textToolState.fontFamily;
                const box = measureTextBox(obj.text, obj.fontSize, obj.fontFamily);
                obj.width = box.width;
                obj.height = box.height;
            }
        });

        redrawLayerObjects(layer);
    };

    textSizeInput.oninput = (e) => {
        const val = Number(e.target.value);
        textToolState.fontSize = val;
        textSizeText.innerText = `${val}px`;
    };

    shapeFillBtn.onclick = () => {
        shapeToolState.mode = "fill";
        syncShapePanel();
    };

    shapeStrokeBtn.onclick = () => {
        shapeToolState.mode = "stroke";
        syncShapePanel();
    };

    shapeStrokeWidthInput.oninput = (e) => {
        const val = Number(e.target.value);
        shapeToolState.strokeWidth = val;
        shapeStrokeWidthText.innerText = `${val}px`;
    };

    [
        { btn: "zoom-collapse", bar: "zoom-sidebar" },
        { btn: "layers-collapse", bar: "layers-sidebar" }
    ].forEach(opt => {
        const b = document.getElementById(opt.btn);
        const s = document.getElementById(opt.bar);
        if (b && s) b.onclick = () => s.classList.toggle("collapsed");
    });

    layerPanel.addEventListener("click", (e) => e.stopPropagation());
    brushPanel.addEventListener("click", (e) => e.stopPropagation());
    watercolorPanel.addEventListener("click", (e) => e.stopPropagation());
    bucketPanel.addEventListener("click", (e) => e.stopPropagation());
    textPanel.addEventListener("click", (e) => e.stopPropagation());
    shapePanel.addEventListener("click", (e) => e.stopPropagation());
    document.getElementById("history-bar").addEventListener("click", (e) => e.stopPropagation());

    document.addEventListener("click", (e) => {
        const clickedThumb = e.target.closest(".layer-thumb");
        const clickedLayerPanel = e.target.closest("#layer-panel");
        const clickedBrushPanel = e.target.closest("#brush-panel");
        const clickedWatercolorPanel = e.target.closest("#watercolor-panel");
        const clickedBucketPanel = e.target.closest("#bucket-panel");
        const clickedTextPanel = e.target.closest("#text-panel");
        const clickedShapePanel = e.target.closest("#shape-panel");
        const clickedToolBrush = e.target.closest("#tool-brush");
        const clickedToolWatercolor = e.target.closest("#tool-watercolor");
        const clickedToolBucket = e.target.closest("#tool-bucket");
        const clickedToolEraser = e.target.closest("#tool-eraser");
        const clickedToolText = e.target.closest("#tool-text");
        const clickedShapeTriangle = e.target.closest("#tool-shape-triangle");
        const clickedShapeRect = e.target.closest("#tool-shape-rect");
        const clickedShapeCircle = e.target.closest("#tool-shape-circle");
        const clickedHistoryBar = e.target.closest("#history-bar");

        if (!clickedThumb && !clickedLayerPanel) closeLayerPanel();
        if (!clickedBrushPanel && !clickedToolBrush && !clickedToolEraser && !clickedHistoryBar) closeBrushPanel();
        if (!clickedWatercolorPanel && !clickedToolWatercolor) closeWatercolorPanel();
        if (!clickedBucketPanel && !clickedToolBucket) closeBucketPanel();
        if (!clickedTextPanel && !clickedToolText) closeTextPanel();
        if (!clickedShapePanel && !clickedShapeTriangle && !clickedShapeRect && !clickedShapeCircle) closeShapePanel();
    });
});