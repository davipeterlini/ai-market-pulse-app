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
ROOT_ENV_FILE="$ROOT_DIR/.env"

read_env_file() {
    local key="$1" local file="$2"
    [ ! -f "$file" ] && return 1
    local val=$(grep -E "^${key}=" "$file" 2>/dev/null | head -1 | cut -d'=' -f2-)
    val="${val#\"}" ; val="${val%\"}"
    val="${val#\'}" ; val="${val%\'}"
    [ -n "$val" ] && echo "$val" && return 0
    return 1
}

check_prerequisites() {
    print_header "Verificando Pré-requisitos"
    if ! command -v gh >/dev/null 2>&1; then print_error "gh CLI não encontrado."; exit 1; fi
    print_success "gh: $(gh --version | head -1)"
}

collect_github_token() {
    print_header "Autenticação GitHub (Personal Access Token)"
    if gh auth status >/dev/null 2>&1; then
        local current_user=$(gh api user --jq '.login' 2>/dev/null || echo "desconhecido")
        print_success "gh já autenticado como: ${BOLD}$current_user${NC}"
        read -p "  Usar esta sessão? (S/n): " USE_EXISTING_SESSION
        [[ ! "$USE_EXISTING_SESSION" =~ ^[nN]$ ]] && return 0
    fi
    print_step "Buscando GITHUB_TOKEN..."
    local token_val=""
    if [ -n "${GITHUB_TOKEN:-}" ]; then
        token_val="$GITHUB_TOKEN"
    elif token_val=$(read_env_file "GITHUB_TOKEN" "$ROOT_ENV_FILE"); then
        print_info "GITHUB_TOKEN encontrado no .env"
    else
        read -p "  GitHub Personal Access Token (ghp_...): " token_val
    fi
    [ -z "$token_val" ] && print_error "GITHUB_TOKEN é obrigatório." && exit 1
    if echo "$token_val" | gh auth login --with-token 2>/dev/null; then
        print_success "Autenticado como: $(gh api user --jq '.login' 2>/dev/null)"
    else
        print_error "Falha ao autenticar com o token."
        exit 1
    fi
    export GH_TOKEN="$token_val"
}

collect_repo_config() {
    print_header "Configuração do Repositório GitHub"
    GCP_CONFIG_FILE="$ROOT_DIR/scripts/.env.gcp-setup"
    [ -f "$GCP_CONFIG_FILE" ] && while IFS='=' read -r key value; do
        [[ "$key" =~ ^#.*$ ]] && continue
        [[ -z "$key" ]] && continue
        case "$key" in PROJECT_ID|REGION|SA_EMAIL|DEV_SERVICE|PRD_SERVICE|GOOGLE_CLIENT_ID|REGISTRY_NAME) export "$key=$value" ;; esac
    done < "$GCP_CONFIG_FILE"
    if [ -z "$GITHUB_REPO" ]; then
        DETECTED_REPO=$(git -C "$ROOT_DIR" remote get-url origin 2>/dev/null | sed 's/.*github\.com[:/]//' | sed 's/\.git$//' || echo "")
        if [ -n "$DETECTED_REPO" ]; then
            print_info "Repositório detectado: ${BOLD}$DETECTED_REPO${NC}"
            read -p "  Usar este? (S/n, ou digite outro): " GITHUB_REPO_INPUT
            if [[ "$GITHUB_REPO_INPUT" =~ ^[nN]$ ]]; then
                read -p "  Repositório (ex: usuario/app): " GITHUB_REPO
            elif [ -n "$GITHUB_REPO_INPUT" ] && [[ ! "$GITHUB_REPO_INPUT" =~ ^[sS]$ ]]; then
                GITHUB_REPO="$GITHUB_REPO_INPUT"
            else
                GITHUB_REPO="$DETECTED_REPO"
            fi
        else
            read -p "  Repositório GitHub (ex: usuario/app): " GITHUB_REPO
        fi
    fi
    [ -z "$GITHUB_REPO" ] && print_error "Repositório é obrigatório." && exit 1
    if ! gh repo view "$GITHUB_REPO" >/dev/null 2>&1; then
        print_error "Repositório '$GITHUB_REPO' não encontrado ou sem acesso."
        exit 1
    fi
    print_success "Repositório verificado: $GITHUB_REPO"
}

set_secret() {
    local secret_name="$1" local secret_value="$2"
    [ -z "$secret_value" ] && print_warning "Pulando $secret_name (valor vazio)" && return
    print_info "Configurando secret: $secret_name"
    if echo "$secret_value" | gh secret set "$secret_name" --repo "$GITHUB_REPO"; then
        print_success "$secret_name configurado"
    else
        print_error "Falha ao configurar $secret_name"
    fi
}

set_variable() {
    local var_name="$1" local var_value="$2"
    print_info "Configurando variable: $var_name=$var_value"
    gh variable set "$var_name" --body "$var_value" --repo "$GITHUB_REPO" && print_success "$var_name configurado" || print_error "Falha ao configurar $var_name"
}

setup_required_secrets() {
    print_header "Configurando Secrets Obrigatórios"
    echo ""
    print_step "1/3: PROJECT_ID"
    if [ -z "$PROJECT_ID" ]; then
        [ -n "${PROJECT_ID:-}" ] && PROJECT_ID="$PROJECT_ID" || read -p "  PROJECT_ID: " PROJECT_ID
    fi
    [ -z "$PROJECT_ID" ] && print_error "PROJECT_ID é obrigatório." && exit 1
    set_secret "PROJECT_ID" "$PROJECT_ID"

    print_step "2/3: GCP_SERVICE_ACCOUNT_KEY"
    local SA_KEY_PATH="${SA_KEY_PATH:-$ROOT_DIR/scripts/service-account-key.json}"
    local GCP_SA_KEY=""
    if [ -f "$SA_KEY_PATH" ]; then
        print_info "  Arquivo de chave encontrado: $SA_KEY_PATH"
        read -p "  Usar este arquivo? (S/n): " USE_SA_FILE
        [[ ! "$USE_SA_FILE" =~ ^[nN]$ ]] && GCP_SA_KEY=$(tr -d '\n ' < "$SA_KEY_PATH")
    fi
    if [ -z "$GCP_SA_KEY" ]; then
        read -p "  Cole o JSON da Service Account (uma linha): " GCP_SA_KEY
    fi
    [ -z "$GCP_SA_KEY" ] && print_warning "GCP_SERVICE_ACCOUNT_KEY não configurado" || set_secret "GCP_SERVICE_ACCOUNT_KEY" "$GCP_SA_KEY"

    print_step "3/3: GOOGLE_CLIENT_ID"
    if [ -z "$GOOGLE_CLIENT_ID" ]; then
        local vite_val="${VITE_GOOGLE_CLIENT_ID:-}"
        [ -z "$vite_val" ] && vite_val=$(read_env_file "VITE_GOOGLE_CLIENT_ID" "$ROOT_ENV_FILE" 2>/dev/null || echo "")
        [ -n "$vite_val" ] && GOOGLE_CLIENT_ID="$vite_val"
    fi
    if [ -z "$GOOGLE_CLIENT_ID" ]; then
        read -p "  GOOGLE_CLIENT_ID: " GOOGLE_CLIENT_ID
    fi
    [ -z "$GOOGLE_CLIENT_ID" ] && print_warning "GOOGLE_CLIENT_ID não configurado" || set_secret "GOOGLE_CLIENT_ID" "$GOOGLE_CLIENT_ID"
}

setup_optional_secrets() {
    print_header "Configurando Secrets Opcionais"
    echo ""
    read -p "GEMINI_API_KEY (opcional, Enter para pular): " GEMINI_API_KEY
    [ -n "$GEMINI_API_KEY" ] && set_secret "GEMINI_API_KEY" "$GEMINI_API_KEY" || print_info "Pulando GEMINI_API_KEY"
}

setup_github_variables() {
    print_header "Configurando GitHub Variables (Feature Flags)"
    echo ""
    print_step "DEPLOY_AI_STUDIO"
    read -p "  Habilitar DEPLOY_AI_STUDIO? (s/N, padrão: false): " DEPLOY_AI_STUDIO_INPUT
    [[ "$DEPLOY_AI_STUDIO_INPUT" =~ ^[sS]$ ]] && set_variable "DEPLOY_AI_STUDIO" "true" || set_variable "DEPLOY_AI_STUDIO" "false"
    print_step "SYNC_WORK_REPO"
    read -p "  Habilitar SYNC_WORK_REPO? (s/N, padrão: false): " SYNC_WORK_REPO_INPUT
    [[ "$SYNC_WORK_REPO_INPUT" =~ ^[sS]$ ]] && set_variable "SYNC_WORK_REPO" "true" || set_variable "SYNC_WORK_REPO" "false"
}

print_summary() {
    print_header "Resumo - Pipeline CI/CD Configurado"
    echo ""
    print_success "Pipeline GitHub Actions configurado com sucesso!"
    echo ""
    print_info "Workflows disponíveis:"
    echo "  📋 tests.yml → Auto: push/PR para main ou develop"
    echo "  🚀 deploy-dev.yml → Manual: workflow_dispatch"
    echo "  🏭 deploy-prd.yml → Auto: push de tag v*"
    echo "  🎯 release.yml → Auto: branch release/*"
    echo ""
    print_info "Acompanhe em: https://github.com/$GITHUB_REPO/actions"
    echo ""
    print_info "Para fazer o primeiro deploy:"
    echo "  gh workflow run deploy-dev.yml --repo $GITHUB_REPO"
    echo ""
}

main() {
    echo ""
    echo -e "${BOLD}${CYAN}╔══════════════════════════════════════════╗${NC}"
    echo -e "${BOLD}${CYAN}║   AI Market Pulse - Setup: Pipeline     ║${NC}"
    echo -e "${BOLD}${CYAN}╚══════════════════════════════════════════╝${NC}"
    echo ""
    check_prerequisites
    collect_github_token
    collect_repo_config
    setup_required_secrets
    setup_optional_secrets
    setup_github_variables
    print_summary
}

main "$@"