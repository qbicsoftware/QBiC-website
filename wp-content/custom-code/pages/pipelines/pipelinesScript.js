// Base path for data
const pipelinesDataLocation = "/wp-content/custom-code/data/json/pipelinesData.json";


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
 * Create a badge element; the modifier class drives its colour in the CSS
 * @param {string} kind - "role" or "service"
 * @param {string} value - category key, e.g. "developed" or "in-service"
 * @param {string} label - visible text
 * @returns {HTMLElement}
 */
function createBadge(kind, value, label) {
    const badge = document.createElement('span');
    badge.classList.add('pipeline-badge', `${kind}-${value}`);
    badge.textContent = label;
    return badge;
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
 * Build one card for a workflow or plugin
 * @param {Object} item - entry from pipelinesData.json
 * @param {Object} categories - label lookup for role/service keys
 * @param {string} type - "Workflow" or "Nextflow plugin"
 * @returns {HTMLElement}
 */
function createPipelineCard(item, categories, type) {
    const card = document.createElement('div');
    card.classList.add('pipeline-card', `role-${item.role}`);

    const typeLabel = document.createElement('p');
    typeLabel.classList.add('pipeline-type');
    typeLabel.textContent = type;
    card.appendChild(typeLabel);

    const name = document.createElement('h3');
    name.classList.add('pipeline-name');
    name.appendChild(createExternalLink(item.url, item.name));
    card.appendChild(name);

    const description = document.createElement('p');
    description.classList.add('pipeline-description');
    description.textContent = item.description;
    card.appendChild(description);

    const badges = document.createElement('div');
    badges.classList.add('pipeline-badges');
    badges.appendChild(createBadge('role', item.role, categories.role[item.role]));
    // Plugins have no service status
    if (item.service) {
        badges.appendChild(createBadge('service', item.service, categories.service[item.service]));
    }
    card.appendChild(badges);

    // Optional extra context, e.g. a change of role over time
    if (item.roleNote) {
        const note = document.createElement('p');
        note.classList.add('pipeline-note');
        note.textContent = item.roleNote;
        card.appendChild(note);
    }

    const links = document.createElement('div');
    links.classList.add('pipeline-links');
    links.appendChild(createExternalLink(item.url, 'Documentation'));
    links.appendChild(createExternalLink(item.repo, 'GitHub'));
    card.appendChild(links);

    return card;
}


/**
 * Render a legend explaining every role and service category
 * @param {Object} categories
 */
function displayLegend(categories) {
    const legend = document.getElementById('pipelines-legend');
    legend.innerHTML = '';

    for (const [kind, values] of Object.entries(categories)) {
        const group = document.createElement('div');
        group.classList.add('pipelines-legend-group');
        for (const [value, label] of Object.entries(values)) {
            group.appendChild(createBadge(kind, value, label));
        }
        legend.appendChild(group);
    }
}


/**
 * Render workflows and plugins into their grids
 * @param {string} pathname - Path to JSON file
 */
async function displayPipelines(pathname) {
    const data = await fetchPipelines(pathname);

    displayLegend(data.categories);

    const workflowsGrid = document.getElementById('workflows-grid');
    workflowsGrid.innerHTML = '';
    for (const workflow of data.workflows) {
        workflowsGrid.appendChild(createPipelineCard(workflow, data.categories, 'Workflow'));
    }

    const pluginsGrid = document.getElementById('plugins-grid');
    pluginsGrid.innerHTML = '';
    for (const plugin of data.plugins) {
        pluginsGrid.appendChild(createPipelineCard(plugin, data.categories, 'Nextflow plugin'));
    }
}


// Run script once DOM is fully loaded
document.addEventListener("DOMContentLoaded", function() {
    displayPipelines(pipelinesDataLocation);
});
