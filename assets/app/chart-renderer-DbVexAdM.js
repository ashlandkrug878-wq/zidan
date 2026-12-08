(() => {
	// src/ui/chart-renderer.js
	var ns = "http://www.w3.org/2000/svg";
	function shape(name, attrs) {
		const el = document.createElementNS(ns, name);
		for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
		return el;
	}
	function draw(kind, values, { label, labels = [], days, through, colors = ["var(--accent)"] } = {}) {
		if (days) {
			if (kind === "bars") {
				const totals = Array(12).fill(0);
				days.forEach((day, i) => {
					totals[Number(day.slice(5, 7)) - 1] += Math.round(values[i] * 100);
				});
				values = totals.map((n) => n / 100);
				labels = totals.map((_, i) => String(i + 1));
			} else {
				values = values.map((v, i) => days[i] > through ? null : v);
				labels = days.map((d, i) => i === 0 || i === days.length - 1 || days.length <= 7 || i % 7 === 0 ? String(+d.slice(-2)) : "");
			}
		}
		const ring = kind === "ring", w = ring ? 120 : 320, h = ring ? 120 : 112;
		const svg = shape("svg", {
			viewBox: "0 0 " + w + " " + h,
			role: "img",
			"aria-label": label,
			class: "ledger-chart " + kind
		});
		const title = shape("title", {});
		title.textContent = label;
		svg.append(title);
		if (ring) {
			const total = values.reduce((a, b) => a + b, 0);
			const attrs = {
				cx: 60,
				cy: 60,
				r: 44,
				fill: "none",
				"stroke-width": 15,
				pathLength: 100
			};
			svg.append(shape("circle", {
				...attrs,
				stroke: "var(--line)"
			}));
			let start = 0;
			values.forEach((v, i) => {
				const part = total ? v / total * 100 : 0;
				if (!part) return;
				svg.append(shape("circle", {
					...attrs,
					stroke: colors[i % colors.length],
					"stroke-dasharray": part + " " + (100 - part),
					"stroke-dashoffset": -start,
					transform: "rotate(-90 60 60)"
				}));
				start += part;
			});
			return svg;
		}
		const max = Math.max(1, ...values), n = values.length;
		const x = (i) => 10 + (i + .5) * 300 / Math.max(n, 1), y = (v) => 85 - 76 * v / max;
		for (const level of [
			9,
			47,
			85
		]) svg.append(shape("line", {
			x1: 8,
			x2: 312,
			y1: level,
			y2: level,
			stroke: "var(--line)"
		}));
		if (kind === "bars") {
			const width = 210 / Math.max(n, 1);
			values.forEach((v, i) => svg.append(shape("rect", {
				x: x(i) - width / 2,
				y: y(v),
				width,
				height: 85 - y(v),
				rx: 2,
				fill: colors[0]
			})));
		} else svg.append(shape("polyline", {
			points: values.flatMap((v, i) => v == null ? [] : [x(i) + "," + y(v)]).join(" "),
			fill: "none",
			stroke: colors[0],
			"stroke-linejoin": "round",
			"stroke-width": 2.5
		}));
		labels.forEach((s, i) => {
			if (s) {
				const t = shape("text", {
					x: x(i),
					y: 104,
					"text-anchor": "middle",
					fill: "currentColor",
					"font-size": 10
				});
				t.textContent = s;
				svg.append(t);
			}
		});
		return svg;
	}
	window.JotbirdChart = draw;
})();
