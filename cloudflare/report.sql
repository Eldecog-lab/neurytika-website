-- Daily counts by branch and language; requests, not unique visitors or leads.
SELECT day, branch, language, audience, SUM(views) AS page_requests
FROM daily_counts
WHERE day >= date('now','-28 days')
GROUP BY day, branch, language, audience
ORDER BY day DESC, branch, language;
