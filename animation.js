
let animationPlayback = null;

function playAnimation(ctx, startPaused = false) {
    return new Promise((resolve) => {
        const checkbox = document.getElementById("showAnimationCheckbox");

        animationPlayback = {
            ctx,
            resolve,
            checkbox,
            timerId: null,
            isPlaying: false,
            finished: false,
            handleCheckboxChange: null
        };

        animationPlayback.handleCheckboxChange = () => {
            if (!checkbox.checked) {
                finishAnimationPlayback();
            }
        };

        checkbox.addEventListener(
            "change",
            animationPlayback.handleCheckboxChange
        );

        if (!checkbox.checked) {
            finishAnimationPlayback();
        } else {
            startAnimationPlayback();
        }
    });
}

function startAnimationPlayback() {
    if (!animationPlayback || animationPlayback.isPlaying) {
        console.log(animationPlayback);
        return;
    }

    animationPlayback.isPlaying = true;
    renderCurrentAnimationStep();
}

function startAnimationFromBeginning(startPaused) {
    const checkbox = document.getElementById("showAnimationCheckbox");

    if (!checkbox.checked) {
        checkbox.checked = true;
        checkbox.dispatchEvent(new Event("change"));
    }

    createDelaunayTriangulation(startPaused);

    if (startPaused) {
        nextAnimationStep();
    }
}

function pauseAnimationPlayback() {
    if (!animationPlayback) return;

    animationPlayback.isPlaying = false;
    clearTimeout(animationPlayback.timerId);
    animationPlayback.timerId = null;
}

function toggleAnimationPlayback() {
    if (!animationPlayback) {
        startAnimationFromBeginning(false);
        return;
    }

    if (animationPlayback.isPlaying) {
        pauseAnimationPlayback();
    } else {
        startAnimationPlayback();
    }
}

function nextAnimationStep() {
    if (!animationPlayback) {
        startAnimationFromBeginning(true);
        return;
    }

    pauseAnimationPlayback();
    renderCurrentAnimationStep();
}

function renderCurrentAnimationStep() {
    if (!animationPlayback) return;

    if (currentStep >= animationSteps.length) {
        finishAnimationPlayback();
        return;
    }

    // currentStep is incremented within renderStep
    renderStep(animationSteps[currentStep], animationPlayback.ctx);

    if (currentStep >= animationSteps.length) {
        finishAnimationPlayback();
        return;
    }

    if (animationPlayback.isPlaying) {
        const delay = Number(
            document.getElementById("animationSpeedSlider").value
        );
        animationPlayback.timerId = setTimeout(
            renderCurrentAnimationStep,
            delay
        );
    }
}

function finishAnimationPlayback() {
    if (!animationPlayback || animationPlayback.finished) return;

    const playback = animationPlayback;
    playback.finished = true;
    clearTimeout(playback.timerId);
    playback.checkbox.removeEventListener(
        "change",
        playback.handleCheckboxChange
    );

    animationPlayback = null;
    playback.resolve();
}

let highlightedCircle = null;
let highlightedTriangle = null;
let highlightedEdge = null;

let animationTriangles = [];
let animationEdges = [];
let animationPoints = [];

function renderStep(step, ctx) {
    switch (step.type) {
        case "addPoint":
            animationPoints.push(step.point);
            break;
        case "showCircumcircle":
            highlightedCircle = step.triangle.circumcircle;
            break;
        case "highlightBadTriangle":
            highlightedTriangle = step.triangle;
            break;
        case "removeBadTriangle":
            highlightedTriangle = null;
            highlightedCircle = null;
            animationTriangles = animationTriangles.filter(function(triangle) {
                return triangle !== step.triangle;
            });
            animationEdges = animationEdges.filter(function(edge) {
                return !(edge.point1 === step.triangle.point1 && edge.point2 === step.triangle.point2) &&
                       !(edge.point1 === step.triangle.point2 && edge.point2 === step.triangle.point3) &&
                       !(edge.point1 === step.triangle.point3 && edge.point2 === step.triangle.point1);
            });
            break;
        case "showEdge":
            animationEdges.push(step.edge);
            break;
        case "addNewTriangle":
            animationTriangles.push(step.triangle);
            break;
    }
    redraw(ctx);
    currentStep++;

    if (animationPlayback && !animationPlayback.isPlaying) {
        // the show edge step doesn't show much, so we also want to render the next step if it's a show edge step
        if (step.type === "showEdge" && currentStep < animationSteps.length) {
            nextAnimationStep();
        }
    }
}

function redraw(ctx) {

    clearCanvasAndRedrawImage();

    drawAnimationPoints(ctx);
    drawAnimationTriangles(ctx);
    drawAnimationEdges(ctx);

    if (highlightedCircle) {
        drawCircumcircle(highlightedCircle, "black", ctx);
    }

    if (highlightedTriangle) {
        drawAnimationTriangle(highlightedTriangle, "red", ctx);
    }

    if (highlightedEdge) {
        ctx.strokeStyle = "black";
        ctx.beginPath();
        ctx.moveTo(highlightedEdge.point1.x, highlightedEdge.point1.y);
        ctx.lineTo(highlightedEdge.point2.x, highlightedEdge.point2.y);
        ctx.stroke();
    }
}

function drawAnimationPoints(ctx) {
    ctx.fillStyle = document.getElementById("lineColor").value;
    animationPoints.forEach(function(point) {
        ctx.beginPath();
        ctx.arc(point.x, point.y, 2, 0, 2 * Math.PI);
        ctx.fill();
    });
}


function drawAnimationTriangles(ctx) {
    animationTriangles.forEach(function(triangle) {
        ctx.strokeStyle = document.getElementById("lineColor").value;
        ctx.beginPath();
        ctx.moveTo(triangle.point1.x, triangle.point1.y);
        ctx.lineTo(triangle.point2.x, triangle.point2.y);
        ctx.lineTo(triangle.point3.x, triangle.point3.y);
        ctx.lineTo(triangle.point1.x, triangle.point1.y);
        ctx.stroke();
        ctx.closePath();
    });
}

function drawAnimationEdges(ctx) {
    animationEdges.forEach(function(edge) {
        ctx.strokeStyle = document.getElementById("lineColor").value;
        ctx.beginPath();
        ctx.moveTo(edge.point1.x, edge.point1.y);
        ctx.lineTo(edge.point2.x, edge.point2.y);
        ctx.stroke();
        ctx.closePath();
    });
}

function drawCircumcircle(circle, color, ctx) {
    ctx.strokeStyle = color;
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.arc(circle.center.x, circle.center.y, circle.radius, 0, 2 * Math.PI);
    ctx.stroke();
    ctx.closePath();
    ctx.setLineDash([]);
}

function drawAnimationTriangle(triangle, color, ctx) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(triangle.point1.x, triangle.point1.y);
    ctx.lineTo(triangle.point2.x, triangle.point2.y);
    ctx.lineTo(triangle.point3.x, triangle.point3.y);
    ctx.lineTo(triangle.point1.x, triangle.point1.y);
    ctx.closePath();
    ctx.stroke();
}

function clearAnimation() {
    animationPoints = [];
    animationTriangles = [];
    animationEdges = [];
    animationSteps = [];
    animationPlayback = null;
    currentStep = 0;
    triangles = [];
    highlightedCircle = null;
    highlightedTriangle = null;
    highlightedEdge = null;
}