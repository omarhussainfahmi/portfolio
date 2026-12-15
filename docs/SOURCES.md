# Sources and attribution

Omar Hussain Fahmi supplied the public profile, work history, education, certifications, contact links and project screenshots.

## Project evidence

- [Stocklumo](https://github.com/omarhussainfahmi/stocklumo) contains the public implementation, tests, workflow and history. The portfolio uses Omar’s 13 screenshots. The dark home page is the cover.
- [Mirfaq’s public showcase](https://mirfaq-by-omar.vercel.app/en/showcase) demonstrates bilingual commerce and care workflows with fictional data. Its source is private. The gallery starts with sign-in and the Arabic guest account overview.
- [Next Chapter](https://github.com/qus0i/Graduation-project) is a team project. Its low-fidelity homepage wireframe comes from the repository. The [team walkthrough](https://lnkd.in/p/evh-tuQV) loads from LinkedIn only when requested. The project report and CV are separate owner downloads.
- [The ASP.NET MVC sample](https://github.com/omarhussainfahmi/ASP.NET-project-Full-dummy-sample-) supplies the implementation details. The project page separates technical assessment and proposed improvements from existing features.
- The Blog links to sections of the project case studies. Standalone articles appear only when supplied.

## Responsive previews and evidence

Stocklumo and Mirfaq use separate desktop, tablet and mobile browser captures. The ASP.NET previews come from the local sample. Next Chapter uses a clearly labeled reconstruction of the reading-list exercise because the original hosted demo is offline. The original gallery and team walkthrough remain available.

The Stocklumo [release run](https://github.com/omarhussainfahmi/stocklumo/actions/runs/44383902755) documents four verification areas. Mirfaq figures come from the private 7 December release report. The Next Chapter figures come from the team evaluation and have no reported sample size. The ASP.NET result comes from running CRUDTests locally at f0289bb against .NET 8 with 17 successes. These are historical results for the named versions.

## Artwork

The OF module, book and code keycaps are original Blender scenes in [scripts/art](../scripts/art). The four orthographic plates share a camera and lighting. Browsers animate their individual projections and use responsive AVIF or WebP assets. The book and keycaps are illustrations. The gallery uses the original project imagery.

The generated assets are checked in. To regenerate them with Blender 4.5, installed npm dependencies and Playwright Chromium, run these commands from the repository root. Use a separate working directory for the large intermediate renders.

```sh
blender -b -t 6 -P scripts/art/assembly.py -- ../renders parts 1600
blender -b -t 6 -P scripts/art/studies.py -- ../renders parts 1250
node scripts/art/export.mjs ../renders
node scripts/art/previews.mjs
node scripts/art/brand.mjs
```

The globe uses the [Natural Earth 1:110m land polygons](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/), available under [Natural Earth’s public domain terms](https://www.naturalearthdata.com/about/terms-of-use/). Download the [pinned v5.1.2 GeoJSON](https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_110m_land.geojson) and run `node scripts/art/land.mjs ../ne_110m_land.geojson` with the path to that file. The script checks its SHA-256 and samples the land into runs of dots. The [Jeddah city reference](https://www.geonames.org/105343/jeddah.html) is from [GeoNames](https://www.geonames.org/about.html), rounded to two decimal places. The globe has no access to visitor location.

Lucide supplies interface icons and Simple Icons supplies technology marks. The site self-hosts Inter and Manrope through their Fontsource packages. Their respective licenses and trademark rights apply.

Performance measurements are lab observations for the recorded configuration. They do not certify the security of linked projects or guarantee the same results on every device.
