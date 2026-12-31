#!/usr/bin/env bash
#
# import-issues.sh - Import all GitHub issues from markdown files
#
# Prerequisites:
#   1. gh CLI authenticated: gh auth login
#   2. Labels created: ./create-labels.sh
#   3. Milestones created: ./create-milestones.sh
#
# Usage:
#   ./import-issues.sh                    # Dry run - show what would be created
#   ./import-issues.sh --execute          # Actually create issues
#   ./import-issues.sh --epic epic-01     # Create specific epic only
#   ./import-issues.sh --mvp 1            # Create all MVP 1 issues
#
# This script creates issues in the correct order:
#   1. Epics first (so stories can reference them)
#   2. Stories in dependency order
#   3. Research tasks
#
# After running, update ISSUES-INDEX.md with the actual issue numbers.

set -euo pipefail

REPO="Radityafijar/master-phd"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DRY_RUN=true
FILTER=""

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --execute)
            DRY_RUN=false
            shift
            ;;
        --epic)
            FILTER="epic:$2"
            shift 2
            ;;
        --mvp)
            FILTER="mvp:$2"
            shift 2
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
done

# Color output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

log_info() { echo -e "${GREEN}[INFO]${NC} $1"; }
log_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
log_error() { echo -e "${RED}[ERROR]${NC} $1"; }

# Parse front matter from markdown file
parse_frontmatter() {
    local file=$1
    local field=$2
    sed -n '/^---$/,/^---$/p' "$file" | grep "^${field}:" | sed "s/^${field}:[[:space:]]*//" | tr -d '"'
}

# Parse labels array from front matter
parse_labels() {
    local file=$1
    sed -n '/^---$/,/^---$/p' "$file" | grep "^labels:" | sed 's/^labels:[[:space:]]*//' | tr -d '[]"' | tr ',' '\n' | xargs
}

# Extract body (everything after second ---)
extract_body() {
    local file=$1
    sed '1,/^---$/d' "$file" | sed '1,/^---$/d'
}

# Create a single issue
create_issue() {
    local file=$1
    local title=$(parse_frontmatter "$file" "title")
    local labels=$(parse_labels "$file")
    local milestone=$(parse_frontmatter "$file" "milestone")
    local body=$(extract_body "$file")
    
    if [[ -z "$title" ]]; then
        log_error "No title found in $file"
        return 1
    fi
    
    # Build label args
    local label_args=""
    for label in $labels; do
        label_args="$label_args --label \"$label\""
    done
    
    # Build milestone arg
    local milestone_arg=""
    if [[ -n "$milestone" ]]; then
        milestone_arg="--milestone \"$milestone\""
    fi
    
    if $DRY_RUN; then
        log_info "[DRY RUN] Would create: $title"
        echo "  Labels: $labels"
        echo "  Milestone: $milestone"
        echo "  File: $file"
        echo ""
    else
        log_info "Creating: $title"
        
        # Create issue
        local cmd="gh issue create --repo \"$REPO\" --title \"$title\" --body-file - $label_args $milestone_arg"
        
        # Execute
        local issue_url
        issue_url=$(echo "$body" | eval "$cmd" 2>&1) || {
            log_error "Failed to create issue: $title"
            log_error "$issue_url"
            return 1
        }
        
        log_info "Created: $issue_url"
        echo ""
        
        # Rate limiting
        sleep 1
    fi
}

# Process all issues in a directory
process_directory() {
    local dir=$1
    local pattern=${2:-"*.md"}
    
    if [[ ! -d "$dir" ]]; then
        log_warn "Directory not found: $dir"
        return 0
    fi
    
    for file in "$dir"/$pattern; do
        [[ -f "$file" ]] || continue
        create_issue "$file"
    done
}

# Main execution
main() {
    log_info "Master-PhD Issue Import Script"
    log_info "==============================="
    
    if $DRY_RUN; then
        log_warn "DRY RUN MODE - No issues will be created"
        log_warn "Use --execute to actually create issues"
        echo ""
    fi
    
    # Check gh CLI
    if ! command -v gh &> /dev/null; then
        log_error "gh CLI not found. Install: https://cli.github.com/"
        exit 1
    fi
    
    # Check authentication
    if ! gh auth status &> /dev/null; then
        log_error "Not authenticated. Run: gh auth login"
        exit 1
    fi
    
    log_info "Repository: $REPO"
    echo ""
    
    # Order: Epics first, then MVPs in order, then research
    
    log_info "=== Creating Epics ==="
    if [[ -z "$FILTER" ]] || [[ "$FILTER" == epic:* ]]; then
        process_directory "$SCRIPT_DIR/epics"
    fi
    
    log_info "=== Creating MVP 1 Stories ==="
    if [[ -z "$FILTER" ]] || [[ "$FILTER" == "mvp:1" ]]; then
        process_directory "$SCRIPT_DIR/mvp-1"
    fi
    
    log_info "=== Creating MVP 2 Stories ==="
    if [[ -z "$FILTER" ]] || [[ "$FILTER" == "mvp:2" ]]; then
        process_directory "$SCRIPT_DIR/mvp-2"
    fi
    
    log_info "=== Creating MVP 3 Stories ==="
    if [[ -z "$FILTER" ]] || [[ "$FILTER" == "mvp:3" ]]; then
        process_directory "$SCRIPT_DIR/mvp-3"
    fi
    
    log_info "=== Creating MVP 4 Stories ==="
    if [[ -z "$FILTER" ]] || [[ "$FILTER" == "mvp:4" ]]; then
        process_directory "$SCRIPT_DIR/mvp-4"
    fi
    
    log_info "=== Creating Research Tasks ==="
    if [[ -z "$FILTER" ]]; then
        process_directory "$SCRIPT_DIR/research"
    fi
    
    log_info "=== Import Complete ==="
    
    if $DRY_RUN; then
        echo ""
        log_warn "This was a dry run. To create issues, run:"
        echo "  $0 --execute"
    fi
}

main "$@"
