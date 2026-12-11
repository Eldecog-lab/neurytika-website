CREATE VIEW IF NOT EXISTS audience_par_jour AS
SELECT day AS jour, branch AS rubrique, language AS langue,
 SUM(CASE WHEN audience='unclassified' THEN views ELSE 0 END) AS consultations_hors_robots_identifies,
 SUM(CASE WHEN audience='known_bot' THEN views ELSE 0 END) AS robots_identifies
FROM daily_counts GROUP BY day,branch,language;
CREATE VIEW IF NOT EXISTS audience_28_jours AS
WITH rubriques(rubrique,langue) AS (VALUES ('frugal-ai','en'),('frugal-ai','fr'),('frugal-ai','es'),('L3','fr'),('audience-information','en'),('audience-information','es'),('audience-information','fr'),('company','en'),('company','es'),('company','fr'),('customer-retention','en'),('customer-retention','es'),('customer-retention','fr'),('data-sovereignty-ai','en'),('data-sovereignty-ai','es'),('data-sovereignty-ai','fr'),('embedded-ai-aerospace','en'),('embedded-ai-aerospace','es'),('embedded-ai-aerospace','fr'),('evidence','en'),('evidence','es'),('evidence','fr'),('fraud-detection','en'),('fraud-detection','es'),('fraud-detection','fr'),('generative-ai-vs-predictive-ai','en'),('generative-ai-vs-predictive-ai','es'),('generative-ai-vs-predictive-ai','fr'),('home','en'),('home','es'),('home','fr'),('intelligence-decision-support','en'),('intelligence-decision-support','es'),('intelligence-decision-support','fr'),('interactive-demo','en'),('interactive-demo','es'),('interactive-demo','fr'),('lead-qualification','en'),('lead-qualification','es'),('lead-qualification','fr'),('maritime-surveillance-ai','en'),('maritime-surveillance-ai','es'),('maritime-surveillance-ai','fr'),('on-premise-ai','en'),('on-premise-ai','es'),('on-premise-ai','fr'),('predictive-analytics','en'),('predictive-analytics','es'),('predictive-analytics','fr'),('product','en'),('product','es'),('product','fr'),('quality-control','en'),('quality-control','es'),('quality-control','fr'),('quiz','en'),('quiz','es'),('quiz','fr'),('responsible-ai','en'),('responsible-ai','es'),('responsible-ai','fr'),('technology-evaluation','en'),('technology-evaluation','es'),('technology-evaluation','fr'))
SELECT r.rubrique,r.langue,
 COALESCE(SUM(CASE WHEN c.audience='unclassified' THEN c.views ELSE 0 END),0) AS consultations_hors_robots_identifies,
 COALESCE(SUM(CASE WHEN c.audience='known_bot' THEN c.views ELSE 0 END),0) AS robots_identifies
FROM rubriques r LEFT JOIN daily_counts c ON c.branch=r.rubrique AND c.language=r.langue
 AND c.day>=date('now','-28 days') AND c.day<date('now')
GROUP BY r.rubrique,r.langue;
