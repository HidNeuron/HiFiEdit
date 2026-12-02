# HiFiEdit: Image Editing with High Fidelity to Both the Original Image and the Editing Requirements

Academic project page with a side-by-side gallery of 700 PIE-Bench image edits per backbone on FLUX.1-dev, SD3.5-Medium, and FLUX.2 [klein] 4B, which is labeled FLUX.1-dev (4B) on the page. The site serves directly from the repository root. The images and annotations live alongside the static HTML, CSS, and JavaScript.

## Preview

Open `index.html` in a browser, or run `python3 -m http.server 8000` in this directory and visit `http://localhost:8000`.

## Enable GitHub Pages

In the GitHub repository, go to **Settings → Pages**. Under **Build and deployment**, choose **Deploy from a branch**. Select the `main` branch and `/ (root)`, then click **Save**. The Pages settings show the published address after deployment.

## Review data

The page computes its outcome totals from `data.js`. All results use the same rating definitions. The revised review revisits 44 previously failed outputs tagged for artifacts. An edit with meaningful progress is a partial success when artifacts or unrelated changes keep it from meeting the success definition.

Update the publication venue in the BibTeX block in `index.html` when it is available.
