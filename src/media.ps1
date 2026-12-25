# Prints one base64(JSON) line whenever the media Windows is playing changes (title, artist, status, position).
# start: the clock time (ms) at which the song was at 0:00, so it only changes on seek or pause.
param([int]$ParentId)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$mgrT = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionManager, Windows.Media.Control, ContentType = WindowsRuntime]
$propT = [Windows.Media.Control.GlobalSystemMediaTransportControlsSessionMediaProperties, Windows.Media.Control, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object {
    $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($op, $type) {
  $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op))
  if (-not $t.Wait(3000)) { throw 'timeout' }
  $t.Result
}
$mgr = Wait-Op ($mgrT::RequestAsync()) $mgrT
$last = $null
while ($true) {
  if (-not (Get-Process -Id $ParentId -ErrorAction SilentlyContinue)) { exit }
  $out = @()
  try {
    $cur = $mgr.GetCurrentSession()
    foreach ($s in @($mgr.GetSessions())) {
      try {
        $l = $s.GetTimelineProperties()
        $rate = $s.GetPlaybackInfo().PlaybackRate; if (-not $rate -or $rate -le 0) { $rate = 1 }
        $start = [math]::Round(($l.LastUpdatedTime.ToUnixTimeMilliseconds() - $l.Position.TotalMilliseconds / $rate) / 500) * 500
        $p = Wait-Op ($s.TryGetMediaPropertiesAsync()) $propT
        $out += [ordered]@{
          app = $s.SourceAppUserModelId; title = $p.Title; artist = $p.Artist; album = $p.AlbumTitle
          genres = (@($p.Genres) -join ', '); playing = ("$($s.GetPlaybackInfo().PlaybackStatus)" -eq 'Playing')
          start = $start; rate = $rate; end = [math]::Round($l.EndTime.TotalSeconds, 1)
          current = ($cur -and $cur.SourceAppUserModelId -eq $s.SourceAppUserModelId)
        }
      } catch {}
    }
  } catch {}
  $json = ConvertTo-Json -InputObject @($out) -Compress
  if ($json -ne $last) {
    $last = $json
    [Console]::Out.WriteLine([Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes($json)))
    [Console]::Out.Flush()
  }
  Start-Sleep -Milliseconds 900
}
