# Lecture des variables d'environnement — ne jamais coder en dur de clés
# (la clé anon est publique mais les clés ne doivent pas être versionnées)
$supabaseUrl = $env:VITE_SUPABASE_URL
$anonKey = $env:VITE_SUPABASE_ANON_KEY

if (-not $supabaseUrl -or -not $anonKey) {
    Write-Host "❌ Variables manquantes. Définissez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY (ex: .env.local)." -ForegroundColor Red
    exit 1
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Test de connexion Supabase" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "URL: $supabaseUrl"
Write-Host ""

# Test 1: API REST - liste des tables
Write-Host "--- Test 1: API REST (endpoint racine) ---" -ForegroundColor Yellow
try {
    $resp = Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/" -Headers $headers -Method GET -ErrorAction Stop
    Write-Host "[OK] API REST accessible" -ForegroundColor Green
} catch {
    $statusCode = $_.Exception.Response.StatusCode
    $msg = $_.Exception.Message
    Write-Host "[ERREUR] API REST: $msg (Status: $statusCode)" -ForegroundColor Red
}

# Test 2: Requete sur la table projects
Write-Host ""
Write-Host "--- Test 2: SELECT * FROM projects (limit 3) ---" -ForegroundColor Yellow
try {
    $projects = Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/projects?select=id,name,title&limit=3" -Headers $headers -Method GET -ErrorAction Stop
    if ($projects -is [array] -and $projects.Count -gt 0) {
        Write-Host "[OK] Table 'projects' accessible - $($projects.Count) projet(s) trouve(s)" -ForegroundColor Green
        foreach ($p in $projects) {
            Write-Host "     - $($p.name): $($p.title)" -ForegroundColor White
        }
    } elseif ($projects -is [array] -and $projects.Count -eq 0) {
        Write-Host "[OK] Table 'projects' accessible - 0 enregistrements (table vide)" -ForegroundColor Yellow
    } else {
        Write-Host "[OK] Table 'projects' accessible" -ForegroundColor Green
    }
} catch {
    $statusCode = $_.Exception.Response.StatusCode
    $msg = $_.Exception.Message
    Write-Host "[ERREUR] projects: $msg (Status: $statusCode)" -ForegroundColor Red
}

# Test 3: Requete sur la table blog_posts
Write-Host ""
Write-Host "--- Test 3: SELECT * FROM blog_posts (limit 3) ---" -ForegroundColor Yellow
try {
    $posts = Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/blog_posts?select=id,title,status&limit=3" -Headers $headers -Method GET -ErrorAction Stop
    if ($posts -is [array] -and $posts.Count -gt 0) {
        Write-Host "[OK] Table 'blog_posts' accessible - $($posts.Count) article(s) trouve(s)" -ForegroundColor Green
        foreach ($b in $posts) {
            Write-Host "     - $($b.title) ($($b.status))" -ForegroundColor White
        }
    } elseif ($posts -is [array] -and $posts.Count -eq 0) {
        Write-Host "[OK] Table 'blog_posts' accessible - 0 enregistrements (table vide)" -ForegroundColor Yellow
    } else {
        Write-Host "[OK] Table 'blog_posts' accessible" -ForegroundColor Green
    }
} catch {
    $statusCode = $_.Exception.Response.StatusCode
    $msg = $_.Exception.Message
    Write-Host "[ERREUR] blog_posts: $msg (Status: $statusCode)" -ForegroundColor Red
}

# Test 4: Requete sur la table partners
Write-Host ""
Write-Host "--- Test 4: SELECT * FROM partners (limit 3) ---" -ForegroundColor Yellow
try {
    $partners = Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/partners?select=id,name,type&limit=3" -Headers $headers -Method GET -ErrorAction Stop
    if ($partners -is [array] -and $partners.Count -gt 0) {
        Write-Host "[OK] Table 'partners' accessible - $($partners.Count) partenaire(s) trouve(s)" -ForegroundColor Green
        foreach ($pt in $partners) {
            Write-Host "     - $($pt.name) ($($pt.type))" -ForegroundColor White
        }
    } elseif ($partners -is [array] -and $partners.Count -eq 0) {
        Write-Host "[OK] Table 'partners' accessible - 0 enregistrements (table vide)" -ForegroundColor Yellow
    } else {
        Write-Host "[OK] Table 'partners' accessible" -ForegroundColor Green
    }
} catch {
    $statusCode = $_.Exception.Response.StatusCode
    $msg = $_.Exception.Message
    Write-Host "[ERREUR] partners: $msg (Status: $statusCode)" -ForegroundColor Red
}

# Test 5: Requete sur la table hero_slides
Write-Host ""
Write-Host "--- Test 5: SELECT * FROM hero_slides ---" -ForegroundColor Yellow
try {
    $slides = Invoke-RestMethod -Uri "$supabaseUrl/rest/v1/hero_slides?select=id,title&limit=3" -Headers $headers -Method GET -ErrorAction Stop
    if ($slides -is [array] -and $slides.Count -gt 0) {
        Write-Host "[OK] Table 'hero_slides' accessible - $($slides.Count) slide(s)" -ForegroundColor Green
    } elseif ($slides -is [array] -and $slides.Count -eq 0) {
        Write-Host "[OK] Table 'hero_slides' accessible - 0 enregistrements (table vide)" -ForegroundColor Yellow
    } else {
        Write-Host "[OK] Table 'hero_slides' accessible" -ForegroundColor Green
    }
} catch {
    $statusCode = $_.Exception.Response.StatusCode
    $msg = $_.Exception.Message
    Write-Host "[ERREUR] hero_slides: $msg (Status: $statusCode)" -ForegroundColor Red
}

# Test 6: Auth endpoint
Write-Host ""
Write-Host "--- Test 6: Auth endpoint (health check) ---" -ForegroundColor Yellow
try {
    $auth = Invoke-RestMethod -Uri "$supabaseUrl/auth/v1/settings" -Headers $headers -Method GET -ErrorAction Stop
    Write-Host "[OK] Auth endpoint accessible" -ForegroundColor Green
} catch {
    $statusCode = $_.Exception.Response.StatusCode
    $msg = $_.Exception.Message
    Write-Host "[ERREUR] Auth: $msg (Status: $statusCode)" -ForegroundColor Red
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host " Tests termines!" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
