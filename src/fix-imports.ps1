Get-ChildItem -Path content -Filter *.mdx -Recurse | ForEach-Object {
    $path = $_.FullName
    $content = Get-Content $path -Raw -Encoding UTF8
    $newContent = $content.Replace('src/components/visualization', 'src/component/visualization')
    $newContent = $newContent.Replace('component/visualization/ml', 'component/visualization/cs/ml')
    [System.IO.File]::WriteAllText($path, $newContent, (New-Object System.Text.UTF8Encoding($false)))
}
