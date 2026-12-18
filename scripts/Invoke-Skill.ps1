<#
.SYNOPSIS
PowerShell runner for standalone skill repository llm-system-prompt-architecture.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/llm-system-prompt-architecture'
)

$ErrorActionPreference = 'Stop'
$SkillId = '176'
$SkillSlug = 'llm-system-prompt-architecture'
$RepoUrl = 'https://github.com/vbc-official/llm-system-prompt-architecture.git'

$RequiredInputs = @(
    @{ Field = 'Agent Role & Scope'; Detail = 'Primary persona, supported tasks, out-of-scope boundaries, and target audience.' },
    @{ Field = 'Policy & Safety Constraints'; Detail = 'Compliance rules, escalation triggers, PII handling, and forbidden actions.' },
    @{ Field = 'Runtime Context Schema'; Detail = 'Dynamic variables injected per turn (user tier, locale, session state, retrieved docs).' },
    @{ Field = 'Model & Token Budget'; Detail = 'Target model family, max system prompt token ceiling, and prompt-caching prefix layout.' }
)
$Checklist = @(
    'Modular system prompt template split into static prefix and dynamic suffix files.',
    'Instruction hierarchy and untrusted-data delimiter specification.',
    'Refusal and escalation policy matrix with approved response templates.',
    'Versioned prompt changelog linked to adversarial and regression eval scores.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Modular System Prompt Architecture and Role Guardrails'
            Category = 'AI, LLM & Agent Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
