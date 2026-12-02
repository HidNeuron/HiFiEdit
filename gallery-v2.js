const byId = id => document.getElementById(id);
const categories = ['Mixed edits', 'Object replacement', 'Object addition', 'Object removal', 'Attribute and content', 'Pose', 'Color', 'Material', 'Background', 'Style'];
const methods = ['hifiedit', 'directedit'];
const ratings = ['Success', 'Partial success', 'Failure'];
const labels = ['Original', 'HiFiEdit', 'DirectEdit'];
const pageSize = 12;
function pairedBackbone(outcomes, editedImage) {
    return cases.map(item => ({
        ...item,
        comment: undefined,
        ...outcomes[item.id],
        images: [item.images[0], ...methods.map(method => editedImage(item.id, method))],
    }));
}

const backboneCases = {
    flux: pairedBackbone(fluxOutcomes, (id, method) =>
        `flux/${method}/${id}/${method === 'hifiedit' ? 'edit_awg' : 'official_edit'}.webp`),
    klein: pairedBackbone(kleinOutcomes, (id, method) => `klein/${method}/${id}/edit.webp${method === "hifiedit" ? "?v=s30-b20" : ""}`),
    sd35: cases,
};
let page = 0;

function element(tag, content, className) {
    const node = document.createElement(tag);
    if (content) node.textContent = content;
    if (className) node.className = className;
    return node;
}

document.querySelectorAll('tr[data-rating]').forEach(row => {
    Object.values(backboneCases).forEach((items, backboneIndex) => {
        methods.forEach((method, methodIndex) => {
            const count = items.filter(item => item[method].status === row.dataset.rating).length;
            row.cells[2 + backboneIndex * methods.length + methodIndex].textContent = count;
        });
    });
});
categories.forEach((category, i) => byId('category').add(new Option(category, i)));
for (const id of ['hifi', 'direct']) {
    byId(id).add(new Option('All outcomes', ''));
    ratings.forEach(rating => byId(id).add(new Option(rating, rating)));
}

function createCard(item) {
    const card = element('article');
    const caseLink = element('a', item.id);
    caseLink.href = '#case=' + byId('backbone').value + '/' + item.id;
    const meta = element('div', '', 'meta');
    meta.append(caseLink, ' · ' + categories[item.category]);
    card.append(meta, element('h3', item.instruction || item.target_prompt));
    const triptych = element('div', '', 'triptych');
    item.images.forEach((src, i) => {
        const figure = element('figure');
        const button = element('button');
        button.type = 'button';
        const captionText = labels[i] + ' · ' + item.id;
        button.setAttribute('aria-label', 'Enlarge ' + captionText);
        const img = element('img');
        img.src = src;
        img.alt = captionText;
        img.loading = 'lazy';
        img.decoding = 'async';
        button.addEventListener('click', () => {
            byId('expanded').src = src;
            byId('expanded').alt = captionText;
            byId('caption').textContent = captionText;
            byId('zoom').showModal();
        });
        button.append(img);
        const caption = element('figcaption', labels[i]);
        if (i > 0) {
            const {status, issue} = item[methods[i - 1]];
            const badge = element('span', status, 'outcome');
            badge.dataset.rating = status;
            caption.append(badge);
            if (issue) caption.append(element('span', issue, 'issue'));
        }
        figure.append(button, caption);
        triptych.append(figure);
    });
    card.append(triptych);
    const details = element('details');
    details.append(
        element('summary', 'View prompts'),
        element('p', 'Source prompt — ' + item.source_prompt),
        element('p', 'Target prompt — ' + item.target_prompt),
    );
    if (item.comment) card.append(element('p', item.comment, 'note'));
    card.append(details);
    return card;
}

function render() {
    const query = byId('query').value.trim().toLowerCase();
    const category = byId('category').value;
    const hifi = byId('hifi').value;
    const direct = byId('direct').value;
    const shown = backboneCases[byId('backbone').value].filter(item =>
        (!category || item.category === category) &&
        (!hifi || item.hifiedit.status === hifi) &&
        (!direct || item.directedit.status === direct) &&
        (!query || [item.id, item.instruction, item.source_prompt, item.target_prompt].join(' ').toLowerCase().includes(query)));
    const pages = Math.max(1, Math.ceil(shown.length / pageSize));
    page = Math.max(0, Math.min(page, pages - 1));
    const start = page * pageSize;
    byId('count').textContent = shown.length
        ? `Showing ${start + 1}–${Math.min(start + pageSize, shown.length)} of ${shown.length} cases`
        : 'No matching cases';
    byId('page').textContent = `${page + 1} / ${pages}`;
    byId('prev').disabled = page === 0;
    byId('next').disabled = page + 1 === pages;
    byId('next-bottom').hidden = byId('next').disabled;
    byId('cases').replaceChildren(...shown.slice(start, start + pageSize).map(createCard));
}

function openCaseLink() {
    const match = /^#case=(?:(flux|sd35|klein)\/)?(\d{12})$/.exec(location.hash);
    if (!match) return false;
    byId('filters').reset();
    byId('backbone').value = match[1] || 'sd35';
    byId('query').value = match[2];
    page = 0;
    render();
    byId('gallery').scrollIntoView();
    return true;
}

byId('filters').addEventListener('submit', event => event.preventDefault());
byId('filters').addEventListener('input', () => { page = 0; render(); });
for (const [id, delta] of [['prev', -1], ['next', 1], ['next-bottom', 1]]) {
    byId(id).addEventListener('click', () => {
        page += delta;
        render();
        if (id === 'next-bottom') byId('count').scrollIntoView();
    });
}
byId('close').addEventListener('click', () => byId('zoom').close());
byId('zoom').addEventListener('click', event => {
    if (event.target === byId('zoom')) byId('zoom').close();
});
byId('copy').addEventListener('click', async () => {
    try {
        await navigator.clipboard.writeText(byId('citation').textContent);
        byId('copy').textContent = 'Copied';
    } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(byId('citation'));
        selection.removeAllRanges();
        selection.addRange(range);
        byId('copy').textContent = 'Selected for copy';
    }
});
window.addEventListener('hashchange', openCaseLink);
if (!openCaseLink()) {
    byId('backbone').value = 'flux';
    byId('category').value = String(categories.indexOf('Object removal'));
    render();
}
