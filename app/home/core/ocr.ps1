# Reads page pictures with the text reader built into Windows: free, offline, no AI.
# ocr.ps1 book.pdf  then page numbers (0-based), one per line, on standard input. One line of JSON per page comes back.
param([string]$file, [double]$scale = 2.4)
$ErrorActionPreference = 'Stop'; [Console]::OutputEncoding = New-Object Text.UTF8Encoding $false
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]; $null = [Windows.Data.Pdf.PdfDocument, Windows.Data.Pdf, ContentType = WindowsRuntime]; $null = [Windows.Media.Ocr.OcrEngine, Windows.Foundation.UniversalApiContract, ContentType = WindowsRuntime]; $null = [Windows.Graphics.Imaging.BitmapDecoder, Windows.Graphics, ContentType = WindowsRuntime]; $null = [Windows.Storage.Streams.InMemoryRandomAccessStream, Windows.Storage.Streams, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asTask = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asAct = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncAction' })[0]
function Wait-Op($op, $type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(); $t.Result }
function Wait-Act($op) { $t = $asAct.Invoke($null, @($op)); $t.Wait() }
$f = Wait-Op ([Windows.Storage.StorageFile]::GetFileFromPathAsync($file)) ([Windows.Storage.StorageFile])
$doc = Wait-Op ([Windows.Data.Pdf.PdfDocument]::LoadFromFileAsync($f)) ([Windows.Data.Pdf.PdfDocument])
$eng = [Windows.Media.Ocr.OcrEngine]::TryCreateFromUserProfileLanguages()
[Console]::Out.WriteLine('{"ready":' + $doc.PageCount + '}')
while ($null -ne ($line = [Console]::In.ReadLine())) {
  if ($line -eq '') { continue }; $n = [int]$line
  try {
    $p = $doc.GetPage([uint32]$n); $s = New-Object Windows.Storage.Streams.InMemoryRandomAccessStream; $o = New-Object Windows.Data.Pdf.PdfPageRenderOptions
    $k = [Math]::Min($scale, 9000 / [Math]::Max($p.Size.Width, $p.Size.Height)); $o.DestinationWidth = [uint32]($p.Size.Width * $k)
    Wait-Act ($p.RenderToStreamAsync($s, $o)); $d = Wait-Op ([Windows.Graphics.Imaging.BitmapDecoder]::CreateAsync($s)) ([Windows.Graphics.Imaging.BitmapDecoder]); $b = Wait-Op ($d.GetSoftwareBitmapAsync()) ([Windows.Graphics.Imaging.SoftwareBitmap])
    $r = Wait-Op ($eng.RecognizeAsync($b)) ([Windows.Media.Ocr.OcrResult]); $all = New-Object Collections.ArrayList
    foreach ($l in $r.Lines) { $w = New-Object Collections.ArrayList; foreach ($x in $l.Words) { $q = $x.BoundingRect; [void]$w.Add(@($x.Text, [Math]::Round($q.X, 1), [Math]::Round($q.Y, 1), [Math]::Round($q.Width, 1), [Math]::Round($q.Height, 1))) }; [void]$all.Add($w) }
    [Console]::Out.WriteLine((ConvertTo-Json @{ p = $n; w = $b.PixelWidth; h = $b.PixelHeight; L = $all } -Depth 6 -Compress)); $s.Dispose(); $b.Dispose(); $p.Dispose()
  } catch { [Console]::Out.WriteLine((ConvertTo-Json @{ p = $n; e = "$_" } -Compress)) }
  [Console]::Out.Flush()
}
