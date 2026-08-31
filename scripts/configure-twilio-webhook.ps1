# __BUSINESS_NAME__ Inbound Webhook Configuration Script
# This script sets the voice webhook on your Twilio incoming phone number to the call
# forwarding & AI agent fallback endpoint for __BUSINESS_NAME__.

param (
    [Parameter(Mandatory=$false)]
    [string]$Domain = "https://__DEPLOY_DOMAIN__",

    [Parameter(Mandatory=$false)]
    [string]$PhoneNumberSid = ""
)

$TwilioCmd = "twilio"
# To use a specific Twilio CLI binary, pass `-TwilioCmd "C:\path\to\twilio.cmd"`.
# If this parameter is added later, uncomment the following block:
# if (-not (Test-Path $TwilioCmd)) {
#     Write-Error "Twilio CLI not found at $TwilioCmd"
#     exit 1
# }

Write-Host "--- __BUSINESS_NAME__ Twilio Webhook Setup ---" -ForegroundColor Cyan
Write-Host "Target Base Domain: $Domain" -ForegroundColor Yellow
$VoiceWebhookUrl = "$Domain/api/twilio/voice"
$FallbackWebhookUrl = "$Domain/api/twilio/voice-fallback"
Write-Host "Voice Webhook URL: $VoiceWebhookUrl" -ForegroundColor Green
Write-Host "Fallback Webhook URL: $FallbackWebhookUrl" -ForegroundColor Green

if ([string]::IsNullOrWhiteSpace($PhoneNumberSid)) {
    Write-Host "`nFetching incoming phone numbers from your Twilio account..." -ForegroundColor Cyan
    & $TwilioCmd api:core:incoming-phone-numbers:list
    Write-Host "`nTo update a specific phone number, run:" -ForegroundColor Yellow
    Write-Host "& '$TwilioCmd' api:core:incoming-phone-numbers:update --sid PNxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx --voice-url '$VoiceWebhookUrl' --voice-method POST --voice-fallback-url '$FallbackWebhookUrl' --voice-fallback-method POST" -ForegroundColor White
} else {
    Write-Host "`nUpdating Twilio Phone Number $PhoneNumberSid..." -ForegroundColor Cyan
    & $TwilioCmd api:core:incoming-phone-numbers:update --sid $PhoneNumberSid --voice-url $VoiceWebhookUrl --voice-method POST --voice-fallback-url $FallbackWebhookUrl --voice-fallback-method POST
    Write-Host "`nPhone number webhook updated successfully!" -ForegroundColor Green
}
