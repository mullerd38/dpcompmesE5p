# dpcompmesE5p

jsPsych experiment on judgments of a medicine's effectiveness (contingency learning).

## Procedure
Participants imagine they are medical researchers testing a medicine against a
fictitious disease. They see 48 patients one at a time (24 receive the medicine,
24 a placebo, in strict alternation), give the pill indicated on screen, and see
whether the patient recovered. They then judge the medicine's effectiveness on a
bidirectional slider (-100 to +100) whose thumb is hidden until the first click.

## Running the experiment
Open `index.html` in Chrome or Firefox on a desktop computer. Data are saved
with DataPipe, so saving only works in the deployed version.

## Built with
jsPsych 7.3.2, a modified html-slider-response plugin
(`jspsych/plugin-html-slider-response_cs.js`), and DataPipe.

## Authors and license
Dominique Muller (Université Grenoble Alpes), based on scripts by Maude Tagand
and Dominique Muller. Released under the GNU GPL v3.0 (see `LICENSE`).
