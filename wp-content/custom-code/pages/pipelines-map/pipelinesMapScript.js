// Base path for data
const pipelinesDataLocation = "/wp-content/custom-code/data/json/pipelinesData.json";

// Material Symbols icon per role / service category (keys as in pipelinesData.json)
const roleIcons = {
    "developed": "star",
    "co-developed": "handshake",
    "contributed": "volunteer_activism"
};
const serviceIcons = {
    "in-service": "check_circle",
    "partly": "contrast",
    "not-yet": "hourglass_empty"
};

const svgNamespace = "http://www.w3.org/2000/svg";


/**
 * Fetch pipeline data (JSON) from the given path
 * @param {string} pathname - Path to JSON file
 * @returns {Object} Parsed JSON data
 */
async function fetchPipelines(pathname) {
    const res = await fetch(pathname);
    const data = await res.json();
    return data;
}


/**
 * Create a Material Symbols icon
 * @param {string} name - icon ligature, e.g. "genetics"
 * @returns {HTMLElement}
 */
function createIcon(name) {
    const icon = document.createElement('span');
    icon.classList.add('material-symbols-outlined');
    icon.setAttribute('aria-hidden', 'true');
    icon.textContent = name;
    return icon;
}


/**
 * Create an external link that opens in a new tab
 * @param {string} href
 * @param {string} text
 * @returns {HTMLElement}
 */
function createExternalLink(href, text) {
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = text;
    return link;
}


/**
 * Create an icon + text line, e.g. for role or service status
 * @param {string} iconName
 * @param {string} text
 * @param {string} className
 * @returns {HTMLElement}
 */
function createMetaItem(iconName, text, className) {
    const item = document.createElement('span');
    item.classList.add('map-meta-item', className);
    item.appendChild(createIcon(iconName));
    item.appendChild(document.createTextNode(text));
    return item;
}


/**
 * Build one pipeline "leaf" of the map
 * @param {Object} item - entry from pipelinesData.json
 * @param {Object} categories - label lookup for role/service keys
 * @param {string} type - "Workflow" or "Nextflow plugin"
 * @returns {HTMLElement}
 */
function createLeaf(item, categories, type) {
    const leaf = document.createElement('div');
    leaf.classList.add('map-leaf');

    const typeLabel = document.createElement('p');
    typeLabel.classList.add('map-leaf-type');
    typeLabel.textContent = type;
    leaf.appendChild(typeLabel);

    const name = document.createElement('h3');
    name.classList.add('map-leaf-name');
    name.appendChild(createExternalLink(item.url, item.name));
    leaf.appendChild(name);

    const description = document.createElement('p');
    description.classList.add('map-leaf-description');
    description.textContent = item.description;
    leaf.appendChild(description);

    const meta = document.createElement('div');
    meta.classList.add('map-meta');
    meta.appendChild(createMetaItem(roleIcons[item.role], categories.role[item.role], `role-${item.role}`));
    // Plugins have no service status
    if (item.service) {
        meta.appendChild(createMetaItem(serviceIcons[item.service], categories.service[item.service], `service-${item.service}`));
    }
    leaf.appendChild(meta);

    // Optional extra context, e.g. a change of role over time
    if (item.roleNote) {
        const note = document.createElement('p');
        note.classList.add('map-leaf-note');
        note.textContent = item.roleNote;
        leaf.appendChild(note);
    }

    const links = document.createElement('div');
    links.classList.add('map-leaf-links');
    links.appendChild(createExternalLink(item.url, 'Documentation'));
    links.appendChild(createExternalLink(item.repo, 'GitHub'));
    leaf.appendChild(links);

    return leaf;
}


/**
 * Build one domain branch (icon bubble + its pipelines)
 * @param {string} domainId
 * @param {Object} domain - {name, icon}
 * @param {HTMLElement[]} leaves
 * @param {number} slot - position around the hub, see .slot-<n> in the CSS
 * @returns {HTMLElement}
 */
function createBranch(domainId, domain, leaves, slot) {
    const branch = document.createElement('div');
    branch.classList.add('map-branch', `domain-${domainId}`, `slot-${slot}`);
    branch.dataset.domain = domainId;
    // stagger the pop-in animation
    branch.style.animationDelay = `${0.15 + slot * 0.1}s`;

    const header = document.createElement('div');
    header.classList.add('map-branch-header');

    const bubble = document.createElement('span');
    bubble.classList.add('map-domain-icon');
    bubble.appendChild(createIcon(domain.icon));
    header.appendChild(bubble);

    const name = document.createElement('h2');
    name.classList.add('map-domain-name');
    name.textContent = domain.name;
    header.appendChild(name);

    branch.appendChild(header);
    for (const leaf of leaves) {
        branch.appendChild(leaf);
    }
    return branch;
}


/**
 * Draw curved connectors from the hub to every branch header.
 * Positions are measured from the rendered layout, so this runs again on resize.
 * @param {HTMLElement} map
 * @param {SVGElement} svg
 */
function drawConnectors(map, svg) {
    svg.innerHTML = '';

    // On narrow screens the map is a vertical list and the CSS hides the SVG
    if (getComputedStyle(svg).display === 'none') {
        return;
    }

    const mapRect = map.getBoundingClientRect();
    const hubRect = map.querySelector('.map-hub').getBoundingClientRect();
    const hubX = hubRect.left + hubRect.width / 2 - mapRect.left;
    const hubY = hubRect.top + hubRect.height / 2 - mapRect.top;

    for (const branch of map.querySelectorAll('.map-branch')) {
        const bubbleRect = branch.querySelector('.map-domain-icon').getBoundingClientRect();
        const bubbleY = bubbleRect.top + bubbleRect.height / 2 - mapRect.top;
        // attach to the side of the bubble that faces the hub
        const isLeft = bubbleRect.left + bubbleRect.width / 2 - mapRect.left < hubX;
        const bubbleX = (isLeft ? bubbleRect.right : bubbleRect.left) - mapRect.left;
        const midX = (hubX + bubbleX) / 2;

        const path = document.createElementNS(svgNamespace, 'path');
        path.setAttribute('d', `M ${hubX} ${hubY} C ${midX} ${hubY}, ${midX} ${bubbleY}, ${bubbleX} ${bubbleY}`);
        path.setAttribute('pathLength', '1');
        path.classList.add('map-connector', `domain-${branch.dataset.domain}`);
        svg.appendChild(path);

        // highlight the connector while hovering its branch
        branch.onmouseenter = () => path.classList.add('active');
        branch.onmouseleave = () => path.classList.remove('active');
    }
}


/**
 * Render the hub, the domain branches and their connectors into #pipelines-map
 * @param {string} pathname - Path to JSON file
 */
async function displayPipelinesMap(pathname) {
    const data = await fetchPipelines(pathname);

    const map = document.getElementById('pipelines-map');
    map.innerHTML = '';

    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.classList.add('map-connectors');
    svg.setAttribute('aria-hidden', 'true');
    map.appendChild(svg);

    const hub = document.createElement('div');
    hub.classList.add('map-hub');
    hub.appendChild(createIcon('hub'));
    const hubTitle = document.createElement('p');
    hubTitle.classList.add('map-hub-title');
    hubTitle.textContent = 'QBiC pipelines';
    hub.appendChild(hubTitle);
    map.appendChild(hub);

    // Group workflows and plugins by domain, in the order the domains are listed
    const items = [
        ...data.workflows.map(item => ({ item, type: 'Workflow' })),
        ...data.plugins.map(item => ({ item, type: 'Nextflow plugin' }))
    ];
    let slot = 0;
    for (const [domainId, domain] of Object.entries(data.domains)) {
        const leaves = items
            .filter(entry => entry.item.domain === domainId)
            .map(entry => createLeaf(entry.item, data.categories, entry.type));
        if (leaves.length > 0) {
            map.appendChild(createBranch(domainId, domain, leaves, slot++));
        }
    }

    const redraw = () => drawConnectors(map, svg);
    new ResizeObserver(redraw).observe(map);
    // icon font changes element sizes once it has loaded
    document.fonts.ready.then(redraw);
}


// Run script once DOM is fully loaded
document.addEventListener("DOMContentLoaded", function() {
    displayPipelinesMap(pipelinesDataLocation);
});
