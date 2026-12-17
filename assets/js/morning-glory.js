const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const left = document.querySelector('.vine-left');
const right = document.querySelector('.vine-right');
const drawings = [];

// Keep the outlines legible even on scaled copies of the SVG drawings.
left.querySelectorAll('defs path').forEach(path => path.setAttribute('vector-effect', 'non-scaling-stroke'));

// Each node is [fraction along this stem, drawing, signed size, angle, opening progress].
// A negative size points the leaf or flower to the left.
function drawStem(svg, path, start, duration, nodes, parent = null, curl = 0) {
    const line = document.createElementNS(svg.namespaceURI, 'path');
    line.setAttribute('pathLength', 1);
    line.setAttribute('stroke-dasharray', 1);
    svg.append(line);
    const shoots = nodes.map(([at, shape, size, angle, opens]) => {
        const group = document.createElementNS(svg.namespaceURI, 'g');
        const drawing = opens === undefined
            ? document.createElementNS(svg.namespaceURI, 'use')
            : document.querySelector('#flower').cloneNode(true);
        if (opens === undefined) {
            drawing.setAttribute('href', '#' + shape);
        } else {
            drawing.removeAttribute('id');
        }
        group.append(drawing);
        svg.append(group);
        return { group, drawing, shape, size, angle, fraction: at, opens };
    });
    const stem = { svg, line, start, duration, shoots, path, parent, curl };
    drawings.push(stem);

    return function branch(at, curve, span, curl, leaves) {
        drawStem(svg, curve, start + at * duration, span, leaves, { stem, at }, curl);
    };
}

const branchLeft = drawStem(left,
    'M62 -3 C31 91 125 126 84 232 S47 370 93 437 C148 517 47 583 63 706 S144 858 87 943 Q60 983 43 956 Q36 942 53 941',
    0, .975, [
        [.024, 'heart', .84, -9], [.091, 'young', -.84, 24],
        [.157, 'trumpet', -.83, -15, .02], [.235, 'lobed', -.85, -13],
        [.338, 'heart', .92, -18], [.428, 'trumpet', .76, -23, .34],
        [.52, 'bloom', .76, 12, .49], [.594, 'young', .72, 37],
        [.687, 'heart', -.85, 19], [.78, 'lobed', .8, 2],
        [.843, 'trumpet', -.93, -11, .825], [.917, 'young', .75, 7]
    ]);
branchLeft(.092, 'c58 26 69 48 54 109 q-6 23 -2 33', .16, .95, [
    [.25, 'young', .56, -14], [.78, 'bud', -.75, 17]
]);
branchLeft(.354, 'c-67 50 19 116 -27 170 q-19 21 -12 47', .24, .76, [
    [.32, 'bud', -.65, 4], [.54, 'lobed', .68, 14], [.81, 'young', .65, -25]
]);
branchLeft(.646, 'c45 33 95 19 87 132', .185, -.85, [
    [.18, 'trumpet', .62, -32, .68], [.54, 'heart', -.55, 6]
]);

const branchRight = drawStem(right,
    'M119 -4 C154 105 51 158 76 258 C99 350 156 387 101 503 S63 668 82 728 C104 792 52 865 110 970',
    0, 1, [
        [.027, 'young', .69, 20], [.067, 'bloom', -1, -6, -.18],
        [.127, 'lobed', .94, 20], [.234, 'heart', -.93, 1],
        [.325, 'young', .72, 28], [.452, 'trumpet', -1.02, 2, .44],
        [.504, 'heart', .84, -11], [.608, 'young', -.85, 18],
        [.72, 'bloom', -.72, 9, .76], [.827, 'trumpet', -.78, -16, .885],
        [.921, 'heart', .69, 6], [.96, 'young', -.77, 7]
    ]);
branchRight(.171, 'c32 46 64 13 52 93 s33 61 27 105', .22, -1.08, [
    [.23, 'bud', .67, 5], [.63, 'young', -.63, 24]
]);
branchRight(.3, 'c-38 36 -72 46 -53 115 q6 17 1 34', .175, -.69, [
    [.32, 'heart', .83, 4], [.74, 'young', -.54, 24]
]);
branchRight(.583, 'c45 71 85 2 67 150 q-4 22 -2 38', .21, -.76, [
    [.16, 'lobed', .79, -53], [.6, 'bud', -.73, 26]
]);
branchRight(.838, 'q67 -8 65 59', .096, -.74, [
    [.7, 'young', .63, 17]
]);

// Map the coordinate pairs in the curves to CSS pixels before measuring arc lengths.
// Main stems come first, so each offshoot can start precisely on its parent.
function layout() {
    const { width, height } = left.getBoundingClientRect();
    if (!width || !height) return;
    const scale = width / 180;
    for (const stem of drawings) {
        const { path, parent, line, shoots, curl } = stem;
        let curve = path.replace(/(-?\d+) (-?\d+)/g, (_, x, y) => `${x * scale} ${y * height / 1000}`);
        if (parent) {
            const { x, y } = parent.stem.point(parent.at);
            curve = `M${x} ${y} ${curve}`;
        }
        line.setAttribute('d', curve);
        const length = line.getTotalLength();
        if (curl) {
            // A tight terminal bend stays round even on portrait screens.
            const dx = scale * curl;
            const dy = Math.abs(dx);
            curve += ` c0 ${30*dy} ${32*dx} ${28*dy} ${30*dx} ${8*dy}
                c${-dx} ${-14*dy} ${-21*dx} ${-10*dy} ${-16*dx} ${dy}
                q${2*dx} ${5*dy} ${7*dx} ${dy}`;
            line.setAttribute('d', curve);
        }
        const total = line.getTotalLength();
        stem.point = fraction => line.getPointAtLength(length * fraction);
        for (const shoot of shoots) {
            const { group, fraction, size, angle } = shoot;
            shoot.at = stem.start + stem.duration * fraction * length / total;
            const { x, y } = stem.point(fraction);
            group.setAttribute('transform',
                `translate(${x} ${y}) scale(${size * scale} ${Math.abs(size) * scale}) rotate(${angle})`);
        }
    }
    paint();
}

function ease(value) {
    const t = Math.min(1, Math.max(0, value));
    return t * t * (3 - 2 * t);
}

// Keep the calyx fixed as the twisted bud swells, flares and turns toward the viewer.
function unfold({ drawing, shape }, t) {
    const front = shape === 'bloom';
    const radius = 1 + 29 * t;
    const depth = 30 + (front ? -6 : 7) * t;
    const belly = 11 + 4 * t - 10 * t * t;
    drawing.querySelector('.tube').setAttribute('d',
        `M-2 1 C${-belly} 14 -4 21 ${-radius} ${depth} H${radius}
         C6 22 ${belly} 12 2 1 Z`);
    drawing.querySelector('.fold').setAttribute('d', `M-2 6 Q7 15 ${-radius * .36} ${depth - 3}`);
    const rim = drawing.querySelector('use');
    rim.setAttribute('opacity', Math.min(1, 5 * t));
    rim.setAttribute('transform',
        `translate(0 ${depth}) scale(${radius / 30} ${t * (front ? .94 : .42)}) rotate(${t * 19})`);
}

function paint() {
    const range = document.documentElement.scrollHeight - window.innerHeight;
    const progress = reducedMotion.matches || range <= 0 ? 1 : Math.max(0, Math.min(1, scrollY / range));
    for (const { svg, line, start, duration, shoots } of drawings) {
        const initial = svg === left ? .26 : .17;
        const growth = initial + (1 - initial) * progress;
        const drawn = Math.min(1, Math.max(0, (growth - start) / duration));
        line.setAttribute('stroke-dashoffset', 1 - drawn);
        for (const shoot of shoots) {
            const { at, group, drawing, opens } = shoot;
            const size = ease((growth - at) / .042);
            const open = opens === undefined ? 0 : ease((progress - opens) / .115);
            if (size === shoot.sizeDrawn && open === shoot.open) continue;
            shoot.sizeDrawn = size;
            shoot.open = open;
            group.setAttribute('opacity', size);
            drawing.setAttribute('transform', `scale(${size})`);
            if (opens !== undefined) unfold(shoot, open);
        }
    }
}

let pending = false;
function requestPaint() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {
        pending = false;
        paint();
    });
}

const observer = new ResizeObserver(layout);
observer.observe(left);
observer.observe(document.body);
window.addEventListener('scroll', requestPaint, { passive: true });
reducedMotion.addEventListener('change', requestPaint);
layout();
