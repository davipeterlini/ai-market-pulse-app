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
SOURCE_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
ROOT_DIR="$SOURCE_DIR"

check_prerequisites() {
    print_header "Verificando Pré-requisitos"
    local missing=0
    if ! command -v git >/dev/null 2>&1; then print_error "git não encontrado."; missing=1; else print_success "git: $(git --version)"; fi
    if ! command -v node >/dev/null 2>&1; then print_error "node não encontrado."; missing=1; else print_success "node: v$(node --version | sed 's/v//')"; fi
    if ! command -v npm >/dev/null 2>&1; then print_error "npm não encontrado."; missing=1; else print_success "npm: $(npm --version)"; fi
    if ! command -v gh >/dev/null 2>&1; then print_warning "gh CLI não encontrado."; else print_success "gh: $(gh --version | head -1)"; fi
    [ $missing -eq 1 ] && exit 1
}

collect_config() {
    print_header "Configuração do Repositório"
    echo ""
    read -p "Nome do novo repositório GitHub: " NEW_REPO_NAME
    [ -z "$NEW_REPO_NAME" ] && print_error "Nome do repositório é obrigatório" && exit 1
    read -p "Organização/usuário GitHub (Enter para usar usuário autenticado): " GITHUB_ORG
    read -p "Repositório privado? (s/N): " IS_PRIVATE
    IS_PRIVATE_FLAG=$([[ "$IS_PRIVATE" =~ ^[sS]$ ]] && echo "--private" || echo "--public")
    echo ""
    print_info "Configuração:"
    print_info "  Novo repo: $NEW_REPO_NAME"
    print_info "  Visibilidade: $IS_PRIVATE_FLAG"
    echo ""
    read -p "Confirmar? (s/N): " CONFIRM
    [[ ! "$CONFIRM" =~ ^[sS]$ ]] && print_info "Cancelado." && exit 0
}

create_github_repo() {
    print_header "Criando Repositório no GitHub"
    if ! command -v gh >/dev/null 2>&1; then
        print_warning "gh CLI não disponível. Crie o repositório manualmente."
        return
    fi
    if ! gh auth status >/dev/null 2>&1; then
        print_info "Fazendo login no GitHub..."
        gh auth login
    fi
    print_step "Criando repositório: $NEW_REPO_NAME"
    local create_cmd="gh repo create $NEW_REPO_NAME $IS_PRIVATE_FLAG --description 'AI Market Pulse'"
    if [ -n "$GITHUB_ORG" ]; then
        create_cmd="gh repo create $GITHUB_ORG/$NEW_REPO_NAME $IS_PRIVATE_FLAG --description 'AI Market Pulse'"
        GITHUB_REMOTE_URL="git@github.com:$GITHUB_ORG/$NEW_REPO_NAME.git"
        GITHUB_REPO_FULL="$GITHUB_ORG/$NEW_REPO_NAME"
    else
        GITHUB_USER=$(gh api user --jq '.login' 2>/dev/null || echo "")
        GITHUB_REMOTE_URL="git@github.com:$GITHUB_USER/$NEW_REPO_NAME.git"
        GITHUB_REPO_FULL="$GITHUB_USER/$NEW_REPO_NAME"
    fi
    eval "$create_cmd" 2>/dev/null || print_warning "Repositório pode já existir. Continuando..."
    print_success "URL do repositório: $GITHUB_REMOTE_URL"
}

setup_code() {
    print_header "Configurando Código"
    cd "$SOURCE_DIR"
    if [ -d ".git" ]; then
        print_info "Diretório já é um repositório git. Pulando inicialização."
    else
        git init
        git add .
        git commit -m "chore: initial commit - AI Market Pulse"
        print_success "Repositório git inicializado"
    fi
    if [ -n "$GITHUB_REMOTE_URL" ]; then
        git remote add origin "$GITHUB_REMOTE_URL" 2>/dev/null || git remote set-url origin "$GITHUB_REMOTE_URL"
        git branch -M main
        git push -u origin main --quiet
        print_success "Código enviado para GitHub"
        git checkout -b develop 2>/dev/null || true
        git push -u origin develop --quiet 2>/dev/null || print_warning "Branch develop pode já existir"
        git checkout main
        print_success "Branch develop criado"
    fi
}

print_summary() {
    print_header "Resumo - Configuração de Código Concluída"
    echo ""
    [ -n "$GITHUB_REPO_FULL" ] && print_info "Repositório GitHub: https://github.com/$GITHUB_REPO_FULL"
    print_info "Diretório local: $SOURCE_DIR"
    echo ""
    print_info "Próximos passos:"
    echo "  1. Execute: npm install"
    echo "  2. Execute: npm run dev"
    echo "  3. Configure o .env com VITE_GOOGLE_CLIENT_ID"
    echo ""
}

main() {
    echo ""
    echo -e "${BOLD}${CYAN}╔══════════════════════════════════════════╗${NC}"
    echo -e "${BOLD}${CYAN}║   AI Market Pulse - Setup: Código       ║${NC}"
    echo -e "${BOLD}${CYAN}╚══════════════════════════════════════════╝${NC}"
    echo ""
    check_prerequisites
    collect_config
    create_github_repo
    setup_code
    print_summary
}

main "$@"