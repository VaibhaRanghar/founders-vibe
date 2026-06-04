# n8n Workflow Setup

## What this does
Watches a Google Sheet for new rows → sends the lead to the backend API → posts a Slack notification with the classification.

## Steps to set up

### 1. Import the workflow
1. Open n8n at `http://localhost:5678`
2. Go to **Workflows → Import from file**
3. Select `workflow.json` from this folder

### 2. Connect Google Sheets
1. Click the **Google Sheets Trigger** node
2. Under **Credential**, click **Create New** and follow the OAuth2 flow
3. Set your **Document ID** — copy it from your Google Sheet URL:  
   `https://docs.google.com/spreadsheets/d/DOCUMENT_ID_IS_HERE/edit`
4. Set **Sheet Name** to match your sheet tab name (default: `Sheet1`)
5. Make sure your sheet has these column headers in row 1:  
   `name | email | phone | source | message`

### 3. Connect Slack
1. Click the **Notify Slack** node
2. Under **Credential**, click **Create New** and connect your Slack workspace via OAuth2
3. Set the **Channel** to the Slack channel you want notifications in (e.g. `#leads`)

### 4. Fix the backend URL
- If n8n is running in Docker and the backend is on your Mac, the URL `http://host.docker.internal:8000/lead` should work automatically
- If you're running n8n locally (not Docker), change the URL to `http://localhost:8000/lead`

### 5. Activate
- Toggle **Active** in the top right of the workflow editor
- Add a new row to your Google Sheet — you should see the lead appear in the dashboard and get a Slack notification within 1 minute

## Testing without Google Sheets
You can trigger the workflow manually:
1. Click the **Google Sheets Trigger** node → **Test step**
2. Or use the **Manual Trigger** alternative — replace the Google Sheets node with a Manual Trigger node and pass test data

## Slack message preview
```
🔔 New Lead Received

Name: Aarav Mehta
Email: aarav.mehta+leads@gmail.com
Source: website_form
Classification: Hot

Suggested Reply:
Hi Aarav! We'd love to help automate your onboarding workflow...
```




