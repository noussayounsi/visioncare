<#
.SYNOPSIS
  Crée le Kanban GitHub « Suivi du projet - VisionCare » et une Issue par tâche (exigence n° 6 du cahier des charges).

.DESCRIPTION
  À lancer par la propriétaire du dépôt (droits d'écriture nécessaires), une seule fois :
    gh auth refresh -s project          # donne au CLI le droit de créer des projets
    .\scripts\github-backlog.ps1 -Repo "Angluar-ICE4/nom-prenom-projet-angular" -Owner "Angluar-ICE4" -DryRun
    .\scripts\github-backlog.ps1 -Repo "Angluar-ICE4/nom-prenom-projet-angular" -Owner "Angluar-ICE4"
  -DryRun affiche ce qui serait créé, sans rien envoyer.

  Le script crée :
  - le projet (GitHub Projects) relié au dépôt ;
  - un champ « Colonne » : 📌 Backlog, 📝 À faire, 🔄 En cours, 👀 En revue, ✅ Terminé ;
  - un champ « Date limite » ;
  - une Issue par tâche (responsable, description, date limite, état), ajoutée au projet et placée dans sa colonne.
  Ensuite, dans GitHub : vue Board > « Group by » > Colonne.

  Les dates des tâches terminées viennent de l'historique Git. Les dates vides sont à compléter
  (dates de remise et de soutenance non connues au moment de l'écriture).
#>
param(
  [Parameter(Mandatory = $true)][string]$Repo,   # ex. "Angluar-ICE4/benali-sarra-visioncare"
  [Parameter(Mandatory = $true)][string]$Owner,  # propriétaire du projet : l'organisation ou votre compte
  [string]$Assignee = '@me',
  [switch]$DryRun
)
$ErrorActionPreference = 'Stop'

$Columns = @('📌 Backlog', '📝 À faire', '🔄 En cours', '👀 En revue', '✅ Terminé')

# Title | label | column index (0-4) | deadline (yyyy-MM-dd or '') | description
$Tasks = @(
  @('Rédiger le cahier des charges et le cadrage', 'documentation', 4, '2026-12-01', 'Besoins, modules, règles santé et IA, choix techniques (docs/cahier-des-charges.md, AGENTS.md).'),
  @('Créer les squelettes Angular et Spring Boot', 'enhancement', 4, '2026-12-01', 'Angular standalone + Signals, Spring Boot 3 / Java 21.'),
  @('Conteneuriser avec Docker Compose', 'enhancement', 4, '2026-12-01', 'Dockerfile frontend multi-étapes (Node puis Nginx), Dockerfile API, docker-compose.yml, .dockerignore, .env.example.'),
  @('Mettre en place PostgreSQL et les migrations Flyway', 'enhancement', 4, '2026-12-02', 'Schéma initial V1, catalogue V2-V3, anatomie V4, alignement du modèle V5.'),
  @('Créer le CRUD backend des marques et lunettes', 'enhancement', 4, '2026-12-02', 'GET/POST/PUT/DELETE sur /api/brands et /api/glasses avec validation.'),
  @('Créer le catalogue Angular', 'enhancement', 4, '2026-12-02', 'Liste, filtres, détail /catalogue/:id, comparaison de 3 montures.'),
  @('Maquettes : modèle HTML de référence', 'documentation', 4, '2026-12-03', 'docs/reference/VisionCare-modele-HTML.html : couleurs, polices, écrans.'),
  @('Porter le modèle HTML dans Angular', 'enhancement', 3, '2026-12-04', 'Accueil, œil éclaté, tests, catalogue, recommandations, tableau de bord, profil, admin, assistant.'),
  @('Documenter toute l''API dans Swagger UI', 'documentation', 3, '2026-12-04', 'Description, paramètres, corps et codes de réponse pour chaque endpoint ; Swagger UI sur /swagger.'),
  @('Interceptor HTTP et codes 401/403', 'enhancement', 3, '2026-12-04', 'Cookie de session, session expirée renvoyée vers la connexion, serveur injoignable.'),
  @('Données de démonstration', 'enhancement', 3, '2026-12-04', 'DemoDataSeeder : comptes de démo et historique de tests (VISIONCARE_DEMO_DATA=true).'),
  @('Créer le dépôt dans l''organisation Angluar-ICE4', 'documentation', 1, '', 'Nom nom-prenom-projet-angular, enseignant ajouté comme collaborateur.'),
  @('Vérifier docker compose up --build de bout en bout', 'bug', 1, '', 'Démarrage complet sur une machine propre, parcours de chaque page.'),
  @('Ajouter la capture Swagger UI au README', 'documentation', 1, '', 'Enregistrer docs/swagger-ui.png depuis http://localhost:8081/swagger.'),
  @('Lancer et compléter les tests unitaires', 'enhancement', 1, '', 'ng test (service, composant, interceptor) et tests Maven.'),
  @('Mettre à jour la conception (diagrammes UML)', 'documentation', 0, '', 'Cas d''utilisation, classes, séquence ; docs/diagrammes-uml.md.'),
  @('Rédiger le rapport (PDF)', 'documentation', 0, '', 'Dossier rapport/.'),
  @('Préparer le support de présentation', 'documentation', 0, '', 'Dossier presentation/.'),
  @('Préparer la soutenance et la démonstration', 'documentation', 0, '', 'Scénario de démo avec les comptes de démonstration ; savoir justifier chaque choix technique.')
)

function Invoke-Gh([string[]]$GhArgs) {
  if ($DryRun) { Write-Host "[dry-run] gh $($GhArgs -join ' ')"; return '{}' }
  $out = & gh @GhArgs
  if ($LASTEXITCODE -ne 0) { throw "gh $($GhArgs[0]) $($GhArgs[1]) a échoué." }
  return ($out -join "`n")
}

# 1. Projet + champs
$project = Invoke-Gh @('project', 'create', '--owner', $Owner, '--title', 'Suivi du projet - VisionCare', '--format', 'json') | ConvertFrom-Json
$num = if ($DryRun) { 0 } else { $project.number }
$projectId = if ($DryRun) { 'PROJECT_ID' } else { $project.id }
Invoke-Gh @('project', 'link', "$num", '--owner', $Owner, '--repo', $Repo) | Out-Null
Invoke-Gh @('project', 'field-create', "$num", '--owner', $Owner, '--name', 'Colonne', '--data-type', 'SINGLE_SELECT', '--single-select-options', ($Columns -join ',')) | Out-Null
Invoke-Gh @('project', 'field-create', "$num", '--owner', $Owner, '--name', 'Date limite', '--data-type', 'DATE') | Out-Null

$colField = $null; $dateField = $null
if (-not $DryRun) {
  $fields = (Invoke-Gh @('project', 'field-list', "$num", '--owner', $Owner, '--format', 'json') | ConvertFrom-Json).fields
  $colField = $fields | Where-Object { $_.name -eq 'Colonne' }
  $dateField = $fields | Where-Object { $_.name -eq 'Date limite' }
}

# 2. Une Issue par tâche
$bodyFile = [IO.Path]::GetTempFileName()
foreach ($t in $Tasks) {
  $title, $label, $col, $due, $desc = $t
  $state = $Columns[$col]
  $body = "**Responsable** : $Assignee`n`n**Description** : $desc`n`n**Date limite** : $(if ($due) { $due } else { 'à définir' })`n`n**État** : $state"
  [IO.File]::WriteAllText($bodyFile, $body, (New-Object Text.UTF8Encoding $false))

  # Réutilise une Issue existante de même titre (ex. #1 et #2 déjà créées).
  $existing = if ($DryRun) { $null } else { (Invoke-Gh @('issue', 'list', '-R', $Repo, '--state', 'all', '--search', "`"$title`" in:title", '--json', 'url,title') | ConvertFrom-Json) | Where-Object { $_.title -eq $title } | Select-Object -First 1 }
  $url = if ($existing) { $existing.url } else { Invoke-Gh @('issue', 'create', '-R', $Repo, '--title', $title, '--body-file', $bodyFile, '--label', $label, '--assignee', $Assignee) }

  $item = Invoke-Gh @('project', 'item-add', "$num", '--owner', $Owner, '--url', "$url".Trim(), '--format', 'json') | ConvertFrom-Json
  if (-not $DryRun) {
    $opt = $colField.options | Where-Object { $_.name -eq $state }
    Invoke-Gh @('project', 'item-edit', '--id', $item.id, '--project-id', $projectId, '--field-id', $colField.id, '--single-select-option-id', $opt.id) | Out-Null
    if ($due) { Invoke-Gh @('project', 'item-edit', '--id', $item.id, '--project-id', $projectId, '--field-id', $dateField.id, '--date', $due) | Out-Null }
    if ($col -eq 4) { & gh issue close "$url".Trim() -R $Repo 2>$null | Out-Null }
  }
  Write-Host "$state  $title"
}
Remove-Item $bodyFile
Write-Host "`nTerminé. Dans GitHub : Projects > Suivi du projet - VisionCare > vue Board > Group by : Colonne."
