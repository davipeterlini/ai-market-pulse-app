#!/bin/bash

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

print_header() { echo -e "\n${BOLD}${CYAN}══════════════════════════════════════════${NC}"; echo -e "${BOLD}${CYAN}  $1${NC}"; echo -e "${BOLD}${CYAN}══════════════════════════════════════════${NC}"; }
print_info() { echo -e "${BLUE}ℹ️  $1${NC}"; }
print_success() { echo -e "${GREEN}✅ $1${NC}"; }
print_error() { echo -e "${RED}❌ $1${NC}"; }
print_warning() { echo -e "${YELLOW}⚠️  $1${NC}"; }
print_step() { echo -e "\n${BOLD}${BLUE}→ $1${NC}"; }

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

check_prerequisites() {
    print_header "Verificando Pré-requisitos"
    if ! command -v gcloud >/dev/null 2>&1; then print_error "gcloud CLI não encontrado."; exit 1; fi
    print_success "gcloud: $(gcloud --version | head -1)"
    if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" 2>/dev/null | grep -q "@"; then
        print_info "Fazendo login no GCP..."
        gcloud auth login
    fi
    GCLOUD_ACCOUNT=$(gcloud auth list --filter=status:ACTIVE --format="value(account)" | head -1)
    print_success "Autenticado como: $GCLOUD_ACCOUNT"
}

collect_config() {
    print_header "Configuração do Projeto GCP"
    if [ -z "$PROJECT_ID" ]; then
        CURRENT_PROJECT=$(gcloud config get-value project 2>/dev/null || echo "")
        if [ -n "$CURRENT_PROJECT" ]; then
            read -p "ID do projeto GCP [$CURRENT_PROJECT]: " PROJECT_ID_INPUT
            PROJECT_ID="${PROJECT_ID_INPUT:-$CURRENT_PROJECT}"
        else
            read -p "ID do projeto GCP: " PROJECT_ID
        fi
    fi
    [ -z "$PROJECT_ID" ] && print_error "PROJECT_ID é obrigatório" && exit 1
    if ! gcloud projects describe "$PROJECT_ID" >/dev/null 2>&1; then
        print_error "Projeto '$PROJECT_ID' não encontrado ou sem acesso."
        exit 1
    fi
    REGION="${REGION:-us-west1}"
    SA_NAME="${SA_NAME:-ai-market-pulse-deploy}"
    REGISTRY_NAME="${REGISTRY_NAME:-ai-market-pulse}"
    DEV_SERVICE="${DEV_SERVICE:-ai-market-pulse-app-dev}"
    PRD_SERVICE="${PRD_SERVICE:-ai-market-pulse-app-prd}"
    read -p "Região GCP [$REGION]: " REGION_INPUT && REGION="${REGION_INPUT:-$REGION}"
    SA_EMAIL="$SA_NAME@$PROJECT_ID.iam.gserviceaccount.com"
    SA_KEY_PATH="$ROOT_DIR/scripts/service-account-key.json"
    echo ""
    print_info "Configuração resumida:"
    print_info "  Projeto: $PROJECT_ID"
    print_info "  Região: $REGION"
    print_info "  Service Account: $SA_EMAIL"
    echo ""
    read -p "Confirmar? (s/N): " CONFIRM
    [[ ! "$CONFIRM" =~ ^[sS]$ ]] && print_info "Cancelado." && exit 0
    gcloud config set project "$PROJECT_ID"
}

enable_apis() {
    print_header "Habilitando APIs GCP"
    local apis=("run.googleapis.com" "cloudbuild.googleapis.com" "artifactregistry.googleapis.com" "iam.googleapis.com" "cloudresourcemanager.googleapis.com" "secretmanager.googleapis.com" "oauth2.googleapis.com" "logging.googleapis.com")
    print_step "Habilitando ${#apis[@]} APIs..."
    gcloud services enable "${apis[@]}" --project="$PROJECT_ID"
    print_success "Todas as APIs habilitadas"
}

create_artifact_registry() {
    print_header "Configurando Artifact Registry"
    print_step "Verificando repositório: $REGISTRY_NAME"
    if gcloud artifacts repositories describe "$REGISTRY_NAME" --location="$REGION" --project="$PROJECT_ID" >/dev/null 2>&1; then
        print_warning "Repositório '$REGISTRY_NAME' já existe. Pulando criação."
    else
        print_step "Criando repositório Docker: $REGISTRY_NAME"
        gcloud artifacts repositories create "$REGISTRY_NAME" --repository-format=docker --location="$REGION" --description="AI Market Pulse Docker images" --project="$PROJECT_ID"
        print_success "Artifact Registry criado: $REGISTRY_NAME"
    fi
    print_step "Configurando autenticação Docker"
    gcloud auth configure-docker "$REGION-docker.pkg.dev" --quiet
    print_success "Docker configurado para $REGION-docker.pkg.dev"
}

create_service_account() {
    print_header "Configurando Service Account"
    if gcloud iam service-accounts describe "$SA_EMAIL" --project="$PROJECT_ID" >/dev/null 2>&1; then
        print_warning "Service Account '$SA_EMAIL' já existe."
    else
        print_step "Criando Service Account: $SA_NAME"
        gcloud iam service-accounts create "$SA_NAME" --display-name="AI Market Pulse Deploy SA" --description="Service account for AI Market Pulse CI/CD deployments" --project="$PROJECT_ID"
        print_success "Service Account criada: $SA_EMAIL"
    fi
    sleep 3
    print_step "Configurando permissões IAM"
    local roles=("roles/run.admin" "roles/cloudbuild.builds.editor" "roles/artifactregistry.writer" "roles/storage.admin" "roles/iam.serviceAccountUser" "roles/logging.logWriter")
    for role in "${roles[@]}"; do
        print_info "Adicionando role: $role"
        gcloud projects add-iam-policy-binding "$PROJECT_ID" --member="serviceAccount:$SA_EMAIL" --role="$role" --quiet
    done
    print_success "Permissões IAM configuradas"
    print_step "Gerando arquivo de chave JSON"
    if [ -f "$SA_KEY_PATH" ]; then
        read -p "Arquivo de chave já existe. Gerar nova? (s/N): " REGEN_KEY
        [[ ! "$REGEN_KEY" =~ ^[sS]$ ]] && print_info "Mantendo chave existente." && return
    fi
    mkdir -p "$(dirname "$SA_KEY_PATH")"
    gcloud iam service-accounts keys create "$SA_KEY_PATH" --iam-account="$SA_EMAIL" --project="$PROJECT_ID"
    print_success "Chave JSON salva em: $SA_KEY_PATH"
    print_warning "IMPORTANTE: Não commite este arquivo! Ele está no .gitignore."
}

save_gcp_config() {
    print_header "Salvando Configuração"
    cat > "$ROOT_DIR/scripts/.env.gcp-setup" << EOF
# AI Market Pulse - Configuração GCP (gerado por setup-gcp.sh)
PROJECT_ID=$PROJECT_ID
REGION=$REGION
SA_EMAIL=$SA_EMAIL
SERVICE_ACCOUNT_KEY_PATH=$SA_KEY_PATH
DEV_SERVICE=$DEV_SERVICE
PRD_SERVICE=$PRD_SERVICE
REGISTRY_NAME=$REGISTRY_NAME
EOF
    print_success "Configuração salva em: scripts/.env.gcp-setup"
}

print_summary() {
    print_header "Resumo - Infraestrutura GCP Configurada"
    echo ""
    print_success "Infraestrutura GCP configurada com sucesso!"
    echo ""
    print_info "Recursos criados:"
    echo "  • Projeto: $PROJECT_ID"
    echo "  • Artifact Registry: $REGISTRY_NAME (região: $REGION)"
    echo "  • Service Account: $SA_EMAIL"
    echo ""
    print_info "Próximos passos:"
    echo "  1. Configure o OAuth no Google Console"
    echo "  2. Execute: ./scripts/setup/setup-git-pipeline.sh"
    echo ""
}

main() {
    echo ""
    echo -e "${BOLD}${CYAN}╔══════════════════════════════════════════╗${NC}"
    echo -e "${BOLD}${CYAN}║   AI Market Pulse - Setup: GCP            ║${NC}"
    echo -e "${BOLD}${CYAN}╚══════════════════════════════════════════╝${NC}"
    echo ""
    check_prerequisites
    collect_config
    enable_apis
    create_artifact_registry
    create_service_account
    save_gcp_config
    print_summary
}

main "$@"