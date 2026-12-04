import { groups, median } from './analysis.js';
import { element } from './charts.js';
import { outline } from './us-outline.js';
import { tooltipFor } from './tooltips.js';

const near = (point, other) => Math.hypot(point.x - other.x, point.y - other.y) < 32;

export function cityMap(container, rows, selectCity) {
  const canvas = container.querySelector('canvas');
  const context = canvas.getContext('2d');
  const cities = Array.from(groups(rows.filter(row => Number.isFinite(row.latitude)
    && Number.isFinite(row.longitude)), 'city'), ([name, sales]) => {
    const pin = element('button', 'city-pin');
    pin.type = 'button';
    tooltipFor(pin, name);
    pin.setAttribute('aria-label', name);
    pin.setAttribute('aria-pressed', 'false');
    pin.addEventListener('click', () => selectCity(name));
    container.append(pin);
    return { name, pin, latitude: median(sales.map(row => row.latitude)),
      longitude: median(sales.map(row => row.longitude)) };
  });

  function draw() {
    const { width, height } = container.getBoundingClientRect();
    if (!width || !height) return;
    const scale = Math.min((width - 36) / 64, (height - 30) / 35);
    const project = (longitude, latitude) => ({
      x: width / 2 + (longitude + 96) * scale,
      y: height / 2 - (latitude - 37.5) * scale * 1.27
    });
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const style = getComputedStyle(container);
    context.fillStyle = style.getPropertyValue('--map-land').trim();
    context.strokeStyle = style.getPropertyValue('--map-border').trim();
    context.lineWidth = 1.2;
    context.beginPath();
    outline.forEach(([lon, lat], index) => {
      const point = project(lon, lat);
      if (index === 0) context.moveTo(point.x, point.y);
      else context.lineTo(point.x, point.y);
    });
    context.closePath();
    context.fill();
    context.stroke();

    const anchors = cities.map(city => project(city.longitude, city.latitude));
    const occupied = [];
    cities.forEach(({ pin }, index) => {
      const anchor = anchors[index];
      let position = anchor;
      // Show distinct buttons even where nearby cities project to the same place.
      for (let radius = 24; occupied.some(other => near(position, other)); radius += 20) {
        const choices = Array.from({ length: 12 }, (_, step) => ({
          x: anchor.x + radius * Math.cos(step * Math.PI / 6),
          y: anchor.y + radius * Math.sin(step * Math.PI / 6)
        }));
        const free = choices.find(point => point.x >= 16 && point.x <= width - 16
          && point.y >= 16 && point.y <= height - 16 && !occupied.some(other => near(point, other)));
        if (free) position = free;
        if (radius > Math.hypot(width, height)) break;
      }
      occupied.push(position);
      pin.style.left = `${position.x}px`;
      pin.style.top = `${position.y}px`;
      if (position !== anchor) {
        context.beginPath();
        context.moveTo(anchor.x, anchor.y);
        context.lineTo(position.x, position.y);
        context.stroke();
        context.beginPath();
        context.arc(anchor.x, anchor.y, 2, 0, Math.PI * 2);
        context.stroke();
      }
    });
  }

  new ResizeObserver(draw).observe(container);
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-theme']
  });

  return selected => {
    for (const { name, pin } of cities) pin.setAttribute('aria-pressed', String(name === selected));
  };
}
