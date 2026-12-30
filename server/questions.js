export const assessmentVersion = 'BASS-FOUNDATION-2026.1';

export const universalQuestions = [
  {
    id: 'U01',
    type: 'single_choice',
    competency: 'Evidence and leakage',
    prompt: 'A predictive model reports 97% accuracy. Later, an audit finds that records from the same patients appear in both the training and test sets. What is the most important concern?',
    options: [
      { value: 'A', label: 'The model probably needs more hidden layers.' },
      { value: 'B', label: 'The test result may be inflated because information from the same patients crossed the split.' },
      { value: 'C', label: 'Accuracy is always an invalid metric.' },
      { value: 'D', label: 'The dataset must be discarded without further inspection.' },
    ],
  },
  {
    id: 'U02',
    type: 'single_choice',
    competency: 'Statistical reasoning',
    prompt: 'A team tests 100 unrelated hypotheses and reports only the 4 results with p-values below 0.05. Which interpretation is most defensible?',
    options: [
      { value: 'A', label: 'All four findings are necessarily false.' },
      { value: 'B', label: 'The four findings prove causation.' },
      { value: 'C', label: 'Multiple testing increases the chance of false-positive findings; the analysis needs an appropriate correction and independent assessment.' },
      { value: 'D', label: 'A p-value below 0.05 removes the need for replication.' },
    ],
  },
  {
    id: 'U03',
    type: 'single_choice',
    competency: 'Study design',
    prompt: 'Two research cohorts show different expression patterns. Most samples in cohort A were processed in one laboratory and most in cohort B in another. What should be investigated before attributing the difference to biology?',
    options: [
      { value: 'A', label: 'Whether laboratory or batch effects are confounded with the cohort labels.' },
      { value: 'B', label: 'Whether the larger cohort should always be removed.' },
      { value: 'C', label: 'Whether the most visually striking genes can be selected.' },
      { value: 'D', label: 'Whether the result can be described as causal.' },
    ],
  },
  {
    id: 'U04',
    type: 'single_choice',
    competency: 'Reasoning under uncertainty',
    prompt: 'A small study does not find a statistically significant difference. What is the strongest conclusion from that result alone?',
    options: [
      { value: 'A', label: 'The two conditions are biologically identical.' },
      { value: 'B', label: 'The hypothesis has been disproved.' },
      { value: 'C', label: 'The study found insufficient evidence to establish a difference; power and uncertainty should be considered.' },
      { value: 'D', label: 'The sample size is irrelevant.' },
    ],
  },
  {
    id: 'U05',
    type: 'single_choice',
    competency: 'Causal reasoning',
    prompt: 'A dataset shows that two variables move together. Which additional step is most useful before claiming that one causes the other?',
    options: [
      { value: 'A', label: 'Increase the number of decimal places in the chart.' },
      { value: 'B', label: 'Investigate confounding, temporal order and a suitable causal design or intervention.' },
      { value: 'C', label: 'Remove observations that do not fit the pattern.' },
      { value: 'D', label: 'Use the word “mechanism” in the report.' },
    ],
  },
];

const specialist = {
  computational_biology: [
    { id: 'S01', competency: 'Pipeline design', prompt: 'You receive a public gene-expression study with a count matrix, sample annotations and incomplete metadata. Describe a defensible analysis pipeline from intake to a report. Include quality checks, metadata checks, preprocessing choices and how you would preserve provenance.' },
    { id: 'S02', competency: 'Generalisation', prompt: 'A gene signature performs well on a random split of one study but poorly on a second independent study. Give at least four plausible explanations and design a sequence of checks to distinguish them.' },
    { id: 'S03', competency: 'Reproducibility', prompt: 'Specify the minimum manifest and execution records you would preserve so another researcher can reproduce your analysis six months later on a different machine.' },
  ],
  cancer_genomics: [
    { id: 'S01', competency: 'Cohort comparability', prompt: 'Two cancer cohorts differ in tissue source, stage distribution and sequencing platform. Explain how you would assess whether a proposed gene-expression signature is robust across them without hiding genuine biological differences.' },
    { id: 'S02', competency: 'Validation design', prompt: 'A paper proposes a gene signature associated with outcome. Design an independent computational validation plan. Address endpoint definition, cohort selection, confounding, data leakage and what result would make you reject the claim.' },
    { id: 'S03', competency: 'Scientific interpretation', prompt: 'A pathway-enrichment result is statistically significant, but the leading genes are weakly expressed and the effect is small. Explain how you would report this without overstating its biological or clinical importance.' },
  ],
  molecular_biology: [
    { id: 'S01', competency: 'Experimental reasoning', prompt: 'A molecular assay produces a signal in both the experimental and negative-control groups. List plausible explanations and describe how you would investigate the control failure before interpreting the result.' },
    { id: 'S02', competency: 'Evidence interpretation', prompt: 'A variant is predicted to alter protein function by two computational tools, but there is no direct functional evidence. Explain what can and cannot be concluded and what independent evidence would strengthen the assessment.' },
    { id: 'S03', competency: 'Reproducibility', prompt: 'Describe how you would document a molecular biology study so that another qualified laboratory can understand the design, controls, sample provenance and analysis decisions.' },
  ],
  bioinformatics: [
    { id: 'S01', competency: 'Data quality', prompt: 'You receive sequencing files from multiple batches with inconsistent sample naming and incomplete metadata. Describe your intake, integrity checks, quality-control and sample-tracking process.' },
    { id: 'S02', competency: 'Pipeline validation', prompt: 'A workflow produces different results after a software update. Explain how you would isolate the cause and establish a versioned, reproducible workflow.' },
    { id: 'S03', competency: 'Interpretation', prompt: 'A variant-calling pipeline identifies many candidate variants. Explain how you would separate technical artefacts from candidates worth further investigation, and document uncertainty.' },
  ],
  ai_data_science: [
    { id: 'S01', competency: 'Evaluation design', prompt: 'Design an evaluation for a model that predicts a biological label from high-dimensional data. Explain how you would prevent leakage, choose metrics, handle imbalance and report uncertainty.' },
    { id: 'S02', competency: 'Dataset shift', prompt: 'A model performs well on one institution’s dataset and poorly on another. Create a diagnostic plan covering population shift, measurement differences, preprocessing and calibration.' },
    { id: 'S03', competency: 'Model governance', prompt: 'Specify the information you would record in a model card and experiment registry so a reviewer can understand the intended use, limitations and evidence behind a model.' },
  ],
  software_engineering: [
    { id: 'S01', competency: 'System design', prompt: 'Design a secure research portal where members can view projects and request access to controlled datasets. Explain identity, roles, audit events and server-side authorisation.' },
    { id: 'S02', competency: 'Reliability', prompt: 'A long-running analysis fails halfway through and may have partially written outputs. Explain how you would design job states, retries, idempotency and output validation.' },
    { id: 'S03', competency: 'Data modelling', prompt: 'Propose a relational data model linking researchers, projects, datasets, dataset versions, computational runs and review decisions. Explain the important constraints.' },
  ],
  microbiology: [
    { id: 'S01', competency: 'Controls and contamination', prompt: 'A microbial analysis produces an unexpected signal in a negative control. Describe possible sources and the decision process you would use before accepting or rejecting the run.' },
    { id: 'S02', competency: 'Evidence quality', prompt: 'Two studies report different microbial community compositions from similar environments. Identify methodological and ecological explanations and propose a fair comparison.' },
    { id: 'S03', competency: 'Data provenance', prompt: 'Describe the metadata needed to make microbial sample records interpretable, traceable and reusable without exposing confidential information.' },
  ],
  general_biology: [
    { id: 'S01', competency: 'Hypothesis design', prompt: 'Turn a broad biological observation into a testable hypothesis. Define variables, suitable controls, measurable outcomes and at least one result that would challenge the hypothesis.' },
    { id: 'S02', competency: 'Conflicting evidence', prompt: 'Three papers reach different conclusions about the same biological question. Explain how you would compare their methods, sample populations, evidence strength and limitations.' },
    { id: 'S03', competency: 'Research integrity', prompt: 'A result is interesting but cannot be reproduced by a colleague. Explain the immediate steps you would take and how you would communicate the uncertainty.' },
  ],
  other: [
    { id: 'S01', competency: 'Domain reasoning', prompt: 'Describe a difficult problem in your discipline. Define the evidence you would need, the assumptions you would test and the strongest alternative explanation.' },
    { id: 'S02', competency: 'Method selection', prompt: 'Compare two possible methods for investigating a problem in your field. Explain trade-offs, limitations, validation and why you would choose one.' },
    { id: 'S03', competency: 'Reproducibility', prompt: 'Explain how you would make your work independently reviewable and reproducible by a collaborator who was not involved in the original work.' },
  ],
};

export function questionsForTrack(track) {
  return {
    version: assessmentVersion,
    estimatedMinutes: 50,
    universal: universalQuestions,
    specialist: specialist[track] ?? specialist.other,
    challenge: {
      id: 'C01',
      prompt: 'A research group claims that a computational signature can distinguish two biologically relevant sample groups. You are asked to independently investigate the claim using an available public dataset and, where possible, a separate cohort. Write a concise research plan. State the question, required data and provenance, preprocessing and quality checks, validation design, likely confounders, evaluation criteria, a result that would falsify the claim, and the limits of any conclusion. Do not claim clinical utility from exploratory computational analysis.',
    },
  };
}

export const correctOptions = {
  U01: 'B',
  U02: 'C',
  U03: 'A',
  U04: 'C',
  U05: 'B',
};

export const trackLabels = {
  computational_biology: 'Computational Biology & Genomics',
  cancer_genomics: 'Cancer Genomics',
  molecular_biology: 'Molecular Biology & Genetics',
  bioinformatics: 'Bioinformatics',
  ai_data_science: 'AI & Data Science',
  software_engineering: 'Research Software Engineering',
  microbiology: 'Microbiology',
  general_biology: 'General Biology / Biotechnology',
  other: 'Other / Interdisciplinary',
};
