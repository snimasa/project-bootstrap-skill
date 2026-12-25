param([Parameter(Mandatory=$true)][ValidateSet('base','minigame','miniprogram','webapp')][string]$Type,[Parameter(Mandatory=$true)][string]$Target,[string]$Name='')
& "$PSScriptRoot\skills\project-bootstrap\scripts\init-project.ps1" -Type $Type -Target $Target -Name $Name
