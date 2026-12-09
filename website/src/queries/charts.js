export const GET_PLATFORMS = `
    SELECT DISTINCT platform_name AS attribute
    FROM platform
    ORDER BY platform_name ASC
`

export const GET_ESRB_RATINGS = `
    SELECT DISTINCT esrb_rating AS attribute
    FROM game
    WHERE esrb_rating IS NOT NULL
    ORDER BY esrb_rating ASC
`

export const GET_GENRES = `
    SELECT DISTINCT genre_name AS attribute
    FROM genre
    ORDER BY genre_name ASC
`

export const GET_GAMES = `
WITH FilteredGames AS (
    SELECT
        EXTRACT(YEAR FROM g.release_date)::int AS release_year,
        g.release_date,
        g.esrb_rating,
        g.metacritic_score,
        g.rawg_rating,
        g.playtime,
        s.global_sales,
        s.na_sales,
        s.eu_sales,
        s.jp_sales,
        s.other_sales,
        sl.price,
        sl.estimated_owners,
        sl.positive_reviews
    FROM game g
    LEFT JOIN (
        SELECT 
            game_id,
            MAX(global_sales) AS global_sales,
            MAX(na_sales) AS na_sales,
            MAX(eu_sales) AS eu_sales,
            MAX(jp_sales) AS jp_sales,
            MAX(other_sales) AS other_sales
            FROM sales
            GROUP BY game_id
    ) s ON s.game_id = g.game_id 
    LEFT JOIN (
        SELECT
            game_id,
            MIN(price) AS price,
            MAX(estimated_owners) AS estimated_owners,
            SUM(positive_reviews) AS positive_reviews
            FROM steamlisting
            GROUP BY game_id
        ) sl ON sl.game_id = g.game_id
    WHERE 
        (g.release_date BETWEEN $1::date AND $2::date OR g.release_date IS NULL)
    )
    SELECT 
        COUNT(*) AS total_count,
        
        (
            SELECT STRING_AGG(release_year || ': ' || year_cnt, ', ' ORDER BY release_year)
            FROM (
                SELECT COALESCE(release_year::text, 'Unknown') AS release_year, COUNT(*) AS year_cnt
                FROM FilteredGames
                GROUP BY release_year
            ) y
        ) AS counts_per_year,
        
        SUM(CASE WHEN esrb_rating = 'Everyone' THEN 1 ELSE 0 END) AS esrb_everyone,
        SUM(CASE WHEN esrb_rating = 'Everyone 10+' THEN 1 ELSE 0 END) AS esrb_everyone_10_plus,
        SUM(CASE WHEN esrb_rating = 'Teen' THEN 1 ELSE 0 END) AS esrb_teen,
        SUM(CASE WHEN esrb_rating = 'Mature' THEN 1 ELSE 0 END) AS esrb_mature,
        SUM(CASE WHEN esrb_rating = 'Adults Only' THEN 1 ELSE 0 END) AS esrb_adults_only,
        SUM(CASE WHEN esrb_rating = 'Rating Pending' THEN 1 ELSE 0 END) AS esrb_rating_pending,
        SUM(CASE WHEN esrb_rating IS NULL THEN 1 ELSE 0 END) AS esrb_unrated,
        
        SUM(CASE WHEN metacritic_score < 50 THEN 1 ELSE 0 END) AS metacritic_0_49,
        SUM(CASE WHEN metacritic_score BETWEEN 50 AND 69 THEN 1 ELSE 0 END) AS metacritic_50_69,
        SUM(CASE WHEN metacritic_score BETWEEN 70 AND 84 THEN 1 ELSE 0 END) AS metacritic_70_84,
        SUM(CASE WHEN metacritic_score >= 85 THEN 1 ELSE 0 END) AS metacritic_85_100,
        
        SUM(CASE WHEN rawg_rating > 0 AND rawg_rating < 2.0 THEN 1 ELSE 0 END) AS rawg_under_2,
        SUM(CASE WHEN rawg_rating >= 2.0 AND rawg_rating < 3.0 THEN 1 ELSE 0 END) AS rawg_2_to_3,
        SUM(CASE WHEN rawg_rating >= 3.0 AND rawg_rating < 4.0 THEN 1 ELSE 0 END) AS rawg_3_to_4,
        SUM(CASE WHEN rawg_rating >= 4.0 THEN 1 ELSE 0 END) AS rawg_4_plus,
        
        SUM(CASE WHEN playtime BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS playtime_1_5h,
        SUM(CASE WHEN playtime BETWEEN 6 AND 20 THEN 1 ELSE 0 END) AS playtime_6_20h,
        SUM(CASE WHEN playtime BETWEEN 21 AND 50 THEN 1 ELSE 0 END) AS playtime_21_50h,
        SUM(CASE WHEN playtime > 50 THEN 1 ELSE 0 END) AS playtime_50h_plus,
        
        SUM(CASE WHEN price = 0 THEN 1 ELSE 0 END) AS price_free,
        SUM(CASE WHEN price > 0 AND price < 10 THEN 1 ELSE 0 END) AS price_under_10,
        SUM(CASE WHEN price >= 10 AND price < 30 THEN 1 ELSE 0 END) AS price_10_to_30,
        SUM(CASE WHEN price >= 30 THEN 1 ELSE 0 END) AS price_30_plus,
        
        SUM(CASE WHEN positive_reviews BETWEEN 1 AND 99 THEN 1 ELSE 0 END) AS reviews_1_99,
        SUM(CASE WHEN positive_reviews BETWEEN 100 AND 999 THEN 1 ELSE 0 END) AS reviews_100_999,
        SUM(CASE WHEN positive_reviews BETWEEN 1000 AND 9999 THEN 1 ELSE 0 END) AS reviews_1k_10k,
        SUM(CASE WHEN positive_reviews >= 10000 THEN 1 ELSE 0 END) AS reviews_10k_plus,
        
        SUM(CASE WHEN global_sales > 0 AND global_sales < 0.1 THEN 1 ELSE 0 END) AS global_sales_under_0_1m,
        SUM(CASE WHEN global_sales >= 0.1 AND global_sales < 1.0 THEN 1 ELSE 0 END) AS global_sales_0_1m_to_1m,
        SUM(CASE WHEN global_sales >= 1.0 THEN 1 ELSE 0 END) AS global_sales_1m_plus,
        
        SUM(CASE WHEN na_sales > 0 AND na_sales < 0.1 THEN 1 ELSE 0 END) AS na_sales_under_0_1m,
        SUM(CASE WHEN na_sales >= 0.1 AND na_sales < 1.0 THEN 1 ELSE 0 END) AS na_sales_0_1m_to_1m,
        SUM(CASE WHEN na_sales >= 1.0 THEN 1 ELSE 0 END) AS na_sales_1m_plus,
        
        SUM(CASE WHEN eu_sales > 0 AND eu_sales < 0.1 THEN 1 ELSE 0 END) AS eu_sales_under_0_1m,
        SUM(CASE WHEN eu_sales >= 0.1 AND eu_sales < 1.0 THEN 1 ELSE 0 END) AS eu_sales_0_1m_to_1m,
        SUM(CASE WHEN eu_sales >= 1.0 THEN 1 ELSE 0 END) AS eu_sales_1m_plus,
        
        SUM(CASE WHEN jp_sales > 0 AND jp_sales < 0.1 THEN 1 ELSE 0 END) AS jp_sales_under_0_1m,
        SUM(CASE WHEN jp_sales >= 0.1 AND jp_sales < 1.0 THEN 1 ELSE 0 END) AS jp_sales_0_1m_to_1m,
        SUM(CASE WHEN jp_sales >= 1.0 THEN 1 ELSE 0 END) AS jp_sales_1m_plus,
        
        SUM(CASE WHEN other_sales > 0 AND other_sales < 0.1 THEN 1 ELSE 0 END) AS other_sales_under_0_1m,
        SUM(CASE WHEN other_sales >= 0.1 AND other_sales < 1.0 THEN 1 ELSE 0 END) AS other_sales_0_1m_to_1m,
        SUM(CASE WHEN other_sales >= 1.0 THEN 1 ELSE 0 END) AS other_sales_1m_plus
    FROM FilteredGames;
`

export const GET_GAMES_OF_GENRE = `
WITH FilteredGames AS (
    SELECT
        EXTRACT(YEAR FROM g.release_date)::int AS release_year,
        g.release_date,
        g.esrb_rating,
        g.metacritic_score,
        g.rawg_rating,
        g.playtime,
        s.global_sales,
        s.na_sales,
        s.eu_sales,
        s.jp_sales,
        s.other_sales,
        sl.price,
        sl.estimated_owners,
        sl.positive_reviews
    FROM game g
    LEFT JOIN (
        SELECT 
            game_id,
            MAX(global_sales) AS global_sales,
            MAX(na_sales) AS na_sales,
            MAX(eu_sales) AS eu_sales,
            MAX(jp_sales) AS jp_sales,
            MAX(other_sales) AS other_sales
            FROM sales
            GROUP BY game_id
    ) s ON s.game_id = g.game_id 
    LEFT JOIN (
        SELECT
            game_id,
            MIN(price) AS price,
            MAX(estimated_owners) AS estimated_owners,
            SUM(positive_reviews) AS positive_reviews
            FROM steamlisting
            GROUP BY game_id
        ) sl ON sl.game_id = g.game_id
    WHERE 
        (g.release_date BETWEEN $1::date AND $2::date OR g.release_date IS NULL)
        AND (
            $3::text IS NULL
            OR EXISTS (
                SELECT 1
                    FROM gamegenre gg
                    JOIN genre ge ON ge.genre_id = gg.genre_id
                    WHERE gg.game_id = g.game_id
                    AND ge.genre_name = $3
            )
        )
    )
    SELECT 
        COUNT(*) AS total_count,
        
        (
            SELECT STRING_AGG(release_year || ': ' || year_cnt, ', ' ORDER BY release_year)
            FROM (
                SELECT COALESCE(release_year::text, 'Unknown') AS release_year, COUNT(*) AS year_cnt
                FROM FilteredGames
                GROUP BY release_year
            ) y
        ) AS counts_per_year,
        
        SUM(CASE WHEN esrb_rating = 'Everyone' THEN 1 ELSE 0 END) AS esrb_everyone,
        SUM(CASE WHEN esrb_rating = 'Everyone 10+' THEN 1 ELSE 0 END) AS esrb_everyone_10_plus,
        SUM(CASE WHEN esrb_rating = 'Teen' THEN 1 ELSE 0 END) AS esrb_teen,
        SUM(CASE WHEN esrb_rating = 'Mature' THEN 1 ELSE 0 END) AS esrb_mature,
        SUM(CASE WHEN esrb_rating = 'Adults Only' THEN 1 ELSE 0 END) AS esrb_adults_only,
        SUM(CASE WHEN esrb_rating = 'Rating Pending' THEN 1 ELSE 0 END) AS esrb_rating_pending,
        SUM(CASE WHEN esrb_rating IS NULL THEN 1 ELSE 0 END) AS esrb_unrated,
        
        SUM(CASE WHEN metacritic_score < 50 THEN 1 ELSE 0 END) AS metacritic_0_49,
        SUM(CASE WHEN metacritic_score BETWEEN 50 AND 69 THEN 1 ELSE 0 END) AS metacritic_50_69,
        SUM(CASE WHEN metacritic_score BETWEEN 70 AND 84 THEN 1 ELSE 0 END) AS metacritic_70_84,
        SUM(CASE WHEN metacritic_score >= 85 THEN 1 ELSE 0 END) AS metacritic_85_100,
        
        SUM(CASE WHEN rawg_rating > 0 AND rawg_rating < 2.0 THEN 1 ELSE 0 END) AS rawg_under_2,
        SUM(CASE WHEN rawg_rating >= 2.0 AND rawg_rating < 3.0 THEN 1 ELSE 0 END) AS rawg_2_to_3,
        SUM(CASE WHEN rawg_rating >= 3.0 AND rawg_rating < 4.0 THEN 1 ELSE 0 END) AS rawg_3_to_4,
        SUM(CASE WHEN rawg_rating >= 4.0 THEN 1 ELSE 0 END) AS rawg_4_plus,
        
        SUM(CASE WHEN playtime BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS playtime_1_5h,
        SUM(CASE WHEN playtime BETWEEN 6 AND 20 THEN 1 ELSE 0 END) AS playtime_6_20h,
        SUM(CASE WHEN playtime BETWEEN 21 AND 50 THEN 1 ELSE 0 END) AS playtime_21_50h,
        SUM(CASE WHEN playtime > 50 THEN 1 ELSE 0 END) AS playtime_50h_plus,
        
        SUM(CASE WHEN price = 0 THEN 1 ELSE 0 END) AS price_free,
        SUM(CASE WHEN price > 0 AND price < 10 THEN 1 ELSE 0 END) AS price_under_10,
        SUM(CASE WHEN price >= 10 AND price < 30 THEN 1 ELSE 0 END) AS price_10_to_30,
        SUM(CASE WHEN price >= 30 THEN 1 ELSE 0 END) AS price_30_plus,
        
        SUM(CASE WHEN positive_reviews BETWEEN 1 AND 99 THEN 1 ELSE 0 END) AS reviews_1_99,
        SUM(CASE WHEN positive_reviews BETWEEN 100 AND 999 THEN 1 ELSE 0 END) AS reviews_100_999,
        SUM(CASE WHEN positive_reviews BETWEEN 1000 AND 9999 THEN 1 ELSE 0 END) AS reviews_1k_10k,
        SUM(CASE WHEN positive_reviews >= 10000 THEN 1 ELSE 0 END) AS reviews_10k_plus,
        
        SUM(CASE WHEN global_sales > 0 AND global_sales < 0.1 THEN 1 ELSE 0 END) AS global_sales_under_0_1m,
        SUM(CASE WHEN global_sales >= 0.1 AND global_sales < 1.0 THEN 1 ELSE 0 END) AS global_sales_0_1m_to_1m,
        SUM(CASE WHEN global_sales >= 1.0 THEN 1 ELSE 0 END) AS global_sales_1m_plus,
        
        SUM(CASE WHEN na_sales > 0 AND na_sales < 0.1 THEN 1 ELSE 0 END) AS na_sales_under_0_1m,
        SUM(CASE WHEN na_sales >= 0.1 AND na_sales < 1.0 THEN 1 ELSE 0 END) AS na_sales_0_1m_to_1m,
        SUM(CASE WHEN na_sales >= 1.0 THEN 1 ELSE 0 END) AS na_sales_1m_plus,
        
        SUM(CASE WHEN eu_sales > 0 AND eu_sales < 0.1 THEN 1 ELSE 0 END) AS eu_sales_under_0_1m,
        SUM(CASE WHEN eu_sales >= 0.1 AND eu_sales < 1.0 THEN 1 ELSE 0 END) AS eu_sales_0_1m_to_1m,
        SUM(CASE WHEN eu_sales >= 1.0 THEN 1 ELSE 0 END) AS eu_sales_1m_plus,
        
        SUM(CASE WHEN jp_sales > 0 AND jp_sales < 0.1 THEN 1 ELSE 0 END) AS jp_sales_under_0_1m,
        SUM(CASE WHEN jp_sales >= 0.1 AND jp_sales < 1.0 THEN 1 ELSE 0 END) AS jp_sales_0_1m_to_1m,
        SUM(CASE WHEN jp_sales >= 1.0 THEN 1 ELSE 0 END) AS jp_sales_1m_plus,
        
        SUM(CASE WHEN other_sales > 0 AND other_sales < 0.1 THEN 1 ELSE 0 END) AS other_sales_under_0_1m,
        SUM(CASE WHEN other_sales >= 0.1 AND other_sales < 1.0 THEN 1 ELSE 0 END) AS other_sales_0_1m_to_1m,
        SUM(CASE WHEN other_sales >= 1.0 THEN 1 ELSE 0 END) AS other_sales_1m_plus
    FROM FilteredGames;
`

export const GET_GAMES_ON_PLATFORM = `
    WITH FilteredGames AS (
    SELECT
        EXTRACT(YEAR FROM g.release_date)::int AS release_year,
        g.release_date,
        g.esrb_rating,
        g.metacritic_score,
        g.rawg_rating,
        g.playtime,
        s.global_sales,
        s.na_sales,
        s.eu_sales,
        s.jp_sales,
        s.other_sales,
        sl.price,
        sl.estimated_owners,
        sl.positive_reviews
    FROM game g
    LEFT JOIN (
        SELECT 
            game_id,
            MAX(global_sales) AS global_sales,
            MAX(na_sales) AS na_sales,
            MAX(eu_sales) AS eu_sales,
            MAX(jp_sales) AS jp_sales,
            MAX(other_sales) AS other_sales
            FROM sales
            GROUP BY game_id
    ) s ON s.game_id = g.game_id 
    LEFT JOIN (
        SELECT
            game_id,
            MIN(price) AS price,
            MAX(estimated_owners) AS estimated_owners,
            SUM(positive_reviews) AS positive_reviews
            FROM steamlisting
            GROUP BY game_id
        ) sl ON sl.game_id = g.game_id
    WHERE 
        (g.release_date BETWEEN $1::date AND $2::date OR g.release_date IS NULL)
        AND (
            $3::text IS NULL
            OR EXISTS (
                SELECT 1
                FROM gameplatform gp
                JOIN platform p ON p.platform_id = gp.platform_id
                WHERE gp.game_id = g.game_id AND p.platform_name = $3
            )
        )
    )
    SELECT 
        COUNT(*) AS total_count,
        
        (
            SELECT STRING_AGG(release_year || ': ' || year_cnt, ', ' ORDER BY release_year)
            FROM (
                SELECT COALESCE(release_year::text, 'Unknown') AS release_year, COUNT(*) AS year_cnt
                FROM FilteredGames
                GROUP BY release_year
            ) y
        ) AS counts_per_year,
        
        SUM(CASE WHEN esrb_rating = 'Everyone' THEN 1 ELSE 0 END) AS esrb_everyone,
        SUM(CASE WHEN esrb_rating = 'Everyone 10+' THEN 1 ELSE 0 END) AS esrb_everyone_10_plus,
        SUM(CASE WHEN esrb_rating = 'Teen' THEN 1 ELSE 0 END) AS esrb_teen,
        SUM(CASE WHEN esrb_rating = 'Mature' THEN 1 ELSE 0 END) AS esrb_mature,
        SUM(CASE WHEN esrb_rating = 'Adults Only' THEN 1 ELSE 0 END) AS esrb_adults_only,
        SUM(CASE WHEN esrb_rating = 'Rating Pending' THEN 1 ELSE 0 END) AS esrb_rating_pending,
        SUM(CASE WHEN esrb_rating IS NULL THEN 1 ELSE 0 END) AS esrb_unrated,
        
        SUM(CASE WHEN metacritic_score < 50 THEN 1 ELSE 0 END) AS metacritic_0_49,
        SUM(CASE WHEN metacritic_score BETWEEN 50 AND 69 THEN 1 ELSE 0 END) AS metacritic_50_69,
        SUM(CASE WHEN metacritic_score BETWEEN 70 AND 84 THEN 1 ELSE 0 END) AS metacritic_70_84,
        SUM(CASE WHEN metacritic_score >= 85 THEN 1 ELSE 0 END) AS metacritic_85_100,
        
        SUM(CASE WHEN rawg_rating > 0 AND rawg_rating < 2.0 THEN 1 ELSE 0 END) AS rawg_under_2,
        SUM(CASE WHEN rawg_rating >= 2.0 AND rawg_rating < 3.0 THEN 1 ELSE 0 END) AS rawg_2_to_3,
        SUM(CASE WHEN rawg_rating >= 3.0 AND rawg_rating < 4.0 THEN 1 ELSE 0 END) AS rawg_3_to_4,
        SUM(CASE WHEN rawg_rating >= 4.0 THEN 1 ELSE 0 END) AS rawg_4_plus,
        
        SUM(CASE WHEN playtime BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS playtime_1_5h,
        SUM(CASE WHEN playtime BETWEEN 6 AND 20 THEN 1 ELSE 0 END) AS playtime_6_20h,
        SUM(CASE WHEN playtime BETWEEN 21 AND 50 THEN 1 ELSE 0 END) AS playtime_21_50h,
        SUM(CASE WHEN playtime > 50 THEN 1 ELSE 0 END) AS playtime_50h_plus,
        
        SUM(CASE WHEN price = 0 THEN 1 ELSE 0 END) AS price_free,
        SUM(CASE WHEN price > 0 AND price < 10 THEN 1 ELSE 0 END) AS price_under_10,
        SUM(CASE WHEN price >= 10 AND price < 30 THEN 1 ELSE 0 END) AS price_10_to_30,
        SUM(CASE WHEN price >= 30 THEN 1 ELSE 0 END) AS price_30_plus,
        
        SUM(CASE WHEN positive_reviews BETWEEN 1 AND 99 THEN 1 ELSE 0 END) AS reviews_1_99,
        SUM(CASE WHEN positive_reviews BETWEEN 100 AND 999 THEN 1 ELSE 0 END) AS reviews_100_999,
        SUM(CASE WHEN positive_reviews BETWEEN 1000 AND 9999 THEN 1 ELSE 0 END) AS reviews_1k_10k,
        SUM(CASE WHEN positive_reviews >= 10000 THEN 1 ELSE 0 END) AS reviews_10k_plus,
        
        SUM(CASE WHEN global_sales > 0 AND global_sales < 0.1 THEN 1 ELSE 0 END) AS global_sales_under_0_1m,
        SUM(CASE WHEN global_sales >= 0.1 AND global_sales < 1.0 THEN 1 ELSE 0 END) AS global_sales_0_1m_to_1m,
        SUM(CASE WHEN global_sales >= 1.0 THEN 1 ELSE 0 END) AS global_sales_1m_plus,
        
        SUM(CASE WHEN na_sales > 0 AND na_sales < 0.1 THEN 1 ELSE 0 END) AS na_sales_under_0_1m,
        SUM(CASE WHEN na_sales >= 0.1 AND na_sales < 1.0 THEN 1 ELSE 0 END) AS na_sales_0_1m_to_1m,
        SUM(CASE WHEN na_sales >= 1.0 THEN 1 ELSE 0 END) AS na_sales_1m_plus,
        
        SUM(CASE WHEN eu_sales > 0 AND eu_sales < 0.1 THEN 1 ELSE 0 END) AS eu_sales_under_0_1m,
        SUM(CASE WHEN eu_sales >= 0.1 AND eu_sales < 1.0 THEN 1 ELSE 0 END) AS eu_sales_0_1m_to_1m,
        SUM(CASE WHEN eu_sales >= 1.0 THEN 1 ELSE 0 END) AS eu_sales_1m_plus,
        
        SUM(CASE WHEN jp_sales > 0 AND jp_sales < 0.1 THEN 1 ELSE 0 END) AS jp_sales_under_0_1m,
        SUM(CASE WHEN jp_sales >= 0.1 AND jp_sales < 1.0 THEN 1 ELSE 0 END) AS jp_sales_0_1m_to_1m,
        SUM(CASE WHEN jp_sales >= 1.0 THEN 1 ELSE 0 END) AS jp_sales_1m_plus,
        
        SUM(CASE WHEN other_sales > 0 AND other_sales < 0.1 THEN 1 ELSE 0 END) AS other_sales_under_0_1m,
        SUM(CASE WHEN other_sales >= 0.1 AND other_sales < 1.0 THEN 1 ELSE 0 END) AS other_sales_0_1m_to_1m,
        SUM(CASE WHEN other_sales >= 1.0 THEN 1 ELSE 0 END) AS other_sales_1m_plus
    FROM FilteredGames;
`

export const GET_GAMES_OF_ESRB = `
    WITH FilteredGames AS (
    SELECT
        EXTRACT(YEAR FROM g.release_date)::int AS release_year,
        g.release_date,
        g.esrb_rating,
        g.metacritic_score,
        g.rawg_rating,
        g.playtime,
        s.global_sales,
        s.na_sales,
        s.eu_sales,
        s.jp_sales,
        s.other_sales,
        sl.price,
        sl.estimated_owners,
        sl.positive_reviews
    FROM game g
    LEFT JOIN (
        SELECT 
            game_id,
            MAX(global_sales) AS global_sales,
            MAX(na_sales) AS na_sales,
            MAX(eu_sales) AS eu_sales,
            MAX(jp_sales) AS jp_sales,
            MAX(other_sales) AS other_sales
            FROM sales
            GROUP BY game_id
    ) s ON s.game_id = g.game_id 
    LEFT JOIN (
        SELECT
            game_id,
            MIN(price) AS price,
            MAX(estimated_owners) AS estimated_owners,
            SUM(positive_reviews) AS positive_reviews
            FROM steamlisting
            GROUP BY game_id
        ) sl ON sl.game_id = g.game_id
    WHERE 
        (g.release_date BETWEEN $1::date AND $2::date OR g.release_date IS NULL)
        AND ($3::text IS NULL OR g.esrb_rating = $3)
    )
    SELECT 
        COUNT(*) AS total_count,
        
        (
            SELECT STRING_AGG(release_year || ': ' || year_cnt, ', ' ORDER BY release_year)
            FROM (
                SELECT COALESCE(release_year::text, 'Unknown') AS release_year, COUNT(*) AS year_cnt
                FROM FilteredGames
                GROUP BY release_year
            ) y
        ) AS counts_per_year,
        
        SUM(CASE WHEN esrb_rating = 'Everyone' THEN 1 ELSE 0 END) AS esrb_everyone,
        SUM(CASE WHEN esrb_rating = 'Everyone 10+' THEN 1 ELSE 0 END) AS esrb_everyone_10_plus,
        SUM(CASE WHEN esrb_rating = 'Teen' THEN 1 ELSE 0 END) AS esrb_teen,
        SUM(CASE WHEN esrb_rating = 'Mature' THEN 1 ELSE 0 END) AS esrb_mature,
        SUM(CASE WHEN esrb_rating = 'Adults Only' THEN 1 ELSE 0 END) AS esrb_adults_only,
        SUM(CASE WHEN esrb_rating = 'Rating Pending' THEN 1 ELSE 0 END) AS esrb_rating_pending,
        SUM(CASE WHEN esrb_rating IS NULL THEN 1 ELSE 0 END) AS esrb_unrated,
        
        SUM(CASE WHEN metacritic_score < 50 THEN 1 ELSE 0 END) AS metacritic_0_49,
        SUM(CASE WHEN metacritic_score BETWEEN 50 AND 69 THEN 1 ELSE 0 END) AS metacritic_50_69,
        SUM(CASE WHEN metacritic_score BETWEEN 70 AND 84 THEN 1 ELSE 0 END) AS metacritic_70_84,
        SUM(CASE WHEN metacritic_score >= 85 THEN 1 ELSE 0 END) AS metacritic_85_100,
        
        SUM(CASE WHEN rawg_rating > 0 AND rawg_rating < 2.0 THEN 1 ELSE 0 END) AS rawg_under_2,
        SUM(CASE WHEN rawg_rating >= 2.0 AND rawg_rating < 3.0 THEN 1 ELSE 0 END) AS rawg_2_to_3,
        SUM(CASE WHEN rawg_rating >= 3.0 AND rawg_rating < 4.0 THEN 1 ELSE 0 END) AS rawg_3_to_4,
        SUM(CASE WHEN rawg_rating >= 4.0 THEN 1 ELSE 0 END) AS rawg_4_plus,
        
        SUM(CASE WHEN playtime BETWEEN 1 AND 5 THEN 1 ELSE 0 END) AS playtime_1_5h,
        SUM(CASE WHEN playtime BETWEEN 6 AND 20 THEN 1 ELSE 0 END) AS playtime_6_20h,
        SUM(CASE WHEN playtime BETWEEN 21 AND 50 THEN 1 ELSE 0 END) AS playtime_21_50h,
        SUM(CASE WHEN playtime > 50 THEN 1 ELSE 0 END) AS playtime_50h_plus,
        
        SUM(CASE WHEN price = 0 THEN 1 ELSE 0 END) AS price_free,
        SUM(CASE WHEN price > 0 AND price < 10 THEN 1 ELSE 0 END) AS price_under_10,
        SUM(CASE WHEN price >= 10 AND price < 30 THEN 1 ELSE 0 END) AS price_10_to_30,
        SUM(CASE WHEN price >= 30 THEN 1 ELSE 0 END) AS price_30_plus,
        
        SUM(CASE WHEN positive_reviews BETWEEN 1 AND 99 THEN 1 ELSE 0 END) AS reviews_1_99,
        SUM(CASE WHEN positive_reviews BETWEEN 100 AND 999 THEN 1 ELSE 0 END) AS reviews_100_999,
        SUM(CASE WHEN positive_reviews BETWEEN 1000 AND 9999 THEN 1 ELSE 0 END) AS reviews_1k_10k,
        SUM(CASE WHEN positive_reviews >= 10000 THEN 1 ELSE 0 END) AS reviews_10k_plus,
        
        SUM(CASE WHEN global_sales > 0 AND global_sales < 0.1 THEN 1 ELSE 0 END) AS global_sales_under_0_1m,
        SUM(CASE WHEN global_sales >= 0.1 AND global_sales < 1.0 THEN 1 ELSE 0 END) AS global_sales_0_1m_to_1m,
        SUM(CASE WHEN global_sales >= 1.0 THEN 1 ELSE 0 END) AS global_sales_1m_plus,
        
        SUM(CASE WHEN na_sales > 0 AND na_sales < 0.1 THEN 1 ELSE 0 END) AS na_sales_under_0_1m,
        SUM(CASE WHEN na_sales >= 0.1 AND na_sales < 1.0 THEN 1 ELSE 0 END) AS na_sales_0_1m_to_1m,
        SUM(CASE WHEN na_sales >= 1.0 THEN 1 ELSE 0 END) AS na_sales_1m_plus,
        
        SUM(CASE WHEN eu_sales > 0 AND eu_sales < 0.1 THEN 1 ELSE 0 END) AS eu_sales_under_0_1m,
        SUM(CASE WHEN eu_sales >= 0.1 AND eu_sales < 1.0 THEN 1 ELSE 0 END) AS eu_sales_0_1m_to_1m,
        SUM(CASE WHEN eu_sales >= 1.0 THEN 1 ELSE 0 END) AS eu_sales_1m_plus,
        
        SUM(CASE WHEN jp_sales > 0 AND jp_sales < 0.1 THEN 1 ELSE 0 END) AS jp_sales_under_0_1m,
        SUM(CASE WHEN jp_sales >= 0.1 AND jp_sales < 1.0 THEN 1 ELSE 0 END) AS jp_sales_0_1m_to_1m,
        SUM(CASE WHEN jp_sales >= 1.0 THEN 1 ELSE 0 END) AS jp_sales_1m_plus,
        
        SUM(CASE WHEN other_sales > 0 AND other_sales < 0.1 THEN 1 ELSE 0 END) AS other_sales_under_0_1m,
        SUM(CASE WHEN other_sales >= 0.1 AND other_sales < 1.0 THEN 1 ELSE 0 END) AS other_sales_0_1m_to_1m,
        SUM(CASE WHEN other_sales >= 1.0 THEN 1 ELSE 0 END) AS other_sales_1m_plus
    FROM FilteredGames;
`

export const GET_NUM_GAMES = `
    SELECT COUNT (*) FROM game
`