#!/bin/bash

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }
print_success() { echo -e "${GREEN}✅ $1${NC}"; }
print_error() { echo -e "${RED}❌ $1${NC}"; }

command_exists() { command -v "$1" >/dev/null 2>&1; }

load_deploy_config() {
    local script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
    source "$script_dir/utils/load-env.sh"
    print_success "Environment loaded successfully"
}

get_version() {
    if [ -n "$VERSION" ]; then
        echo "$VERSION"
    elif command_exists git && [ -d ".git" ]; then
        local git_tag=$(git describe --tags --exact-match 2>/dev/null || echo "")
        if [ -n "$git_tag" ]; then
            echo "${git_tag#v}"
        else
            print_error "No VERSION specified and not on a Git tag"
            exit 1
        fi
    else
        print_error "VERSION not set and Git not available"
        exit 1
    fi
}

cleanup_old_images() {
    local repo="$REGION-docker.pkg.dev/$PROJECT_ID/cloud-run-source-deploy/$SERVICE_NAME"
    local keep=5
    print_info "Cleaning up old images in Artifact Registry (keeping last $keep)..."
    local old_images
    old_images=$(gcloud artifacts docker images list "$repo" \
        --include-tags --sort-by=~CREATE_TIME --format="get(version)" --quiet 2>/dev/null | tail -n +$((keep + 1)))
    if [ -z "$old_images" ]; then
        print_info "No old images to remove"
        return 0
    fi
    local count=0
    while IFS= read -r digest; do
        [ -z "$digest" ] && continue
        if gcloud artifacts docker images delete "$repo@$digest" --delete-tags --quiet 2>/dev/null; then
            count=$((count + 1))
        fi
    done <<< "$old_images"
    print_success "Removed $count old image(s) from Artifact Registry"
}

load_deploy_config

if [ -z "$PROJECT_ID" ]; then
    print_error "PROJECT_ID is not set"
    exit 1
fi

REGION="${REGION:-us-west1}"
SERVICE_NAME="${SERVICE_NAME:-ai-market-pulse-app-prd}"
SERVICE_PORT="${SERVICE_PORT:-8080}"
SERVICE_MEMORY="${SERVICE_MEMORY:-1Gi}"
SERVICE_CPU="${SERVICE_CPU:-1000m}"
SERVICE_MAX_INSTANCES="${SERVICE_MAX_INSTANCES:-100}"
SERVICE_MIN_INSTANCES="${SERVICE_MIN_INSTANCES:-0}"

VERSION=$(get_version)
LABEL_VERSION=$(echo "$VERSION" | sed 's/\./-/g')

echo ""
echo "═══════════════════════════════════════════════════════"
echo "  🚀 AI Market Pulse - Production Deployment"
echo "═══════════════════════════════════════════════════════"
echo ""

print_info "Checking prerequisites..."
if ! command_exists npm; then print_error "npm is not installed."; exit 1; fi
print_success "npm is installed"
if ! command_exists gcloud; then print_error "gcloud is not installed."; exit 1; fi
print_success "gcloud is installed"

print_info "Authenticating with Service Account..."
if [ -z "$SERVICE_ACCOUNT_KEY_PATH" ]; then
    print_error "SERVICE_ACCOUNT_KEY_PATH not set in .env file"
    exit 1
fi
if [ ! -f "$SERVICE_ACCOUNT_KEY_PATH" ]; then
    print_error "Service account key file not found: $SERVICE_ACCOUNT_KEY_PATH"
    exit 1
fi

gcloud auth activate-service-account --key-file="$SERVICE_ACCOUNT_KEY_PATH" --quiet
SERVICE_ACCOUNT_EMAIL=$(gcloud auth list --filter=status:ACTIVE --format="value(account)" 2>/dev/null | head -n 1)
print_success "Service account activated: $SERVICE_ACCOUNT_EMAIL"

echo ""
print_info "Setting project to $PROJECT_ID..."
gcloud config set project "$PROJECT_ID" --quiet
print_success "Project configured"

print_info "Setting application version..."
if command_exists jq; then
    jq ".version = \"$VERSION\"" package.json > "${package.json}.tmp" && mv "${package.json}.tmp" package.json
else
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/\"version\": *\"[^\"]*\"/\"version\": \"$VERSION\"/" package.json
    else
        sed -i "s/\"version\": *\"[^\"]*\"/\"version\": \"$VERSION\"/" package.json
    fi
fi
print_success "Version set to $VERSION in package.json"

echo ""
print_info "Deployment configuration:"
echo "  Project ID: $PROJECT_ID"
echo "  Region: $REGION"
echo "  Service Name: $SERVICE_NAME"
echo "  App Version: $VERSION"
echo "  Label Version: v$LABEL_VERSION"
echo ""

print_info "Installing dependencies..."
npm ci
print_success "Dependencies installed"

print_info "Building application..."
npm run build
print_success "Application built successfully"

if [ ! -d "dist" ] || [ -z "$(ls -A dist 2>/dev/null)" ]; then
    print_error "dist/ directory is empty or doesn't exist"
    exit 1
fi

print_info "Deploying with Cloud Build..."
print_info "Container image will be stored in Artifact Registry with tag: $VERSION"

ENV_VARS_ARRAY=("NODE_ENV=production")
if [ -n "$GEMINI_API_KEY" ]; then
    ENV_VARS_ARRAY+=("GEMINI_API_KEY=$GEMINI_API_KEY")
fi
if [ -n "$VITE_GOOGLE_CLIENT_ID" ]; then
    ENV_VARS_ARRAY+=("VITE_GOOGLE_CLIENT_ID=$VITE_GOOGLE_CLIENT_ID")
fi
ENV_VARS=$(IFS=,; echo "${ENV_VARS_ARRAY[*]}")
print_info "Environment variables: $ENV_VARS"

print_info "Starting Cloud Build deployment..."
echo ""

if gcloud run deploy "$SERVICE_NAME" \
    --source . \
    --region "$REGION" \
    --project "$PROJECT_ID" \
    --platform managed \
    --port "$SERVICE_PORT" \
    --memory "$SERVICE_MEMORY" \
    --cpu "$SERVICE_CPU" \
    --max-instances "$SERVICE_MAX_INSTANCES" \
    --min-instances "$SERVICE_MIN_INSTANCES" \
    --set-env-vars "$ENV_VARS" \
    --labels "version=v$LABEL_VERSION,deployed-by=deploy-script,method=cloud-build,environment=production" \
    --tag "$VERSION" \
    --allow-unauthenticated \
    --quiet; then
    print_success "Service deployed successfully"
else
    print_error "Service deployment failed"
    exit 1
fi

print_info "Verifying deployment..."
if SERVICE_URL=$(gcloud run services describe "$SERVICE_NAME" --region "$REGION" --project "$PROJECT_ID" --format='value(status.url)' 2>/dev/null); then
    REVISION_NAME=$(gcloud run services describe "$SERVICE_NAME" --region "$REGION" --project "$PROJECT_ID" --format='value(status.latestReadyRevisionName)' 2>/dev/null)
    echo ""
    echo "═══════════════════════════════════════════════════════"
    print_success "Deployment completed successfully!"
    echo "═══════════════════════════════════════════════════════"
    echo ""
    print_info "Service URL: ${GREEN}$SERVICE_URL${NC}"
    print_info "Active Revision: $REVISION_NAME"
    print_info "Application Version: ${GREEN}v$VERSION${NC}"
    echo ""
    print_info "Container images are stored in Artifact Registry:"
    echo "  https://console.cloud.google.com/artifacts?project=$PROJECT_ID"
    echo "  Tag: $VERSION"
    echo ""
else
    print_warning "Could not retrieve service URL (service may still be deploying)"
fi

cleanup_old_images
print_success "Happy coding!"
echo ""