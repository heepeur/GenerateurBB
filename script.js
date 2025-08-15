// =============================================
// Utilitaires et helpers
// =============================================
const showNotification = (message, type = 'info') => {
    // Créer la notification
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 1000;
        padding: 16px 24px;
        border-radius: 12px;
        color: white;
        font-weight: 500;
        box-shadow: 0 8px 32px rgba(0,0,0,0.3);
        backdrop-filter: blur(20px);
        transform: translateX(400px);
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        max-width: 350px;
        word-wrap: break-word;
    `;
    
    // Couleurs selon le type
    const colors = {
        success: 'background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); color: #1a1a1a;',
        error: 'background: linear-gradient(135deg, #ef5350, #f44336);',
        info: 'background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);',
        warning: 'background: linear-gradient(135deg, #ffa726, #ff9800);'
    };
    
    notification.style.cssText += colors[type] || colors.info;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Animer l'entrée
    setTimeout(() => {
        notification.style.transform = 'translateX(0)';
    }, 100);
    
    // Supprimer après 3 secondes
    setTimeout(() => {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 400);
    }, 3000);
};

const animateElement = (element, animation = 'pulse') => {
    element.style.animation = `${animation} 0.6s ease-in-out`;
    setTimeout(() => {
        element.style.animation = '';
    }, 600);
};

// =============================================
// Gestion des onglets
// =============================================
document.querySelectorAll('.tab-button').forEach(button => {
    button.addEventListener('click', () => {
        // Retirer la classe active de tous les boutons et contenus
        document.querySelectorAll('.tab-button').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        
        // Ajouter la classe active au bouton cliqué et au contenu correspondant
        button.classList.add('active');
        document.getElementById(button.dataset.tab).classList.add('active');
        
        // Animation du bouton
        animateElement(button, 'pulse');
    });
});

// =============================================
// Génération du formulaire
// =============================================
document.getElementById('generate-form').addEventListener('click', () => {
    const template = document.getElementById('bbcode-template').value;
    const formContainer = document.getElementById('generated-form');
    const formSection = document.getElementById('form-section');
    
    // Vider le conteneur
    formContainer.innerHTML = '';
    
    // Extraire les champs uniques du template
    const fields = [...new Set(template.match(/{([^}]+)}/g))]?.map(f => f.slice(1, -1)) || [];
    
    if (fields.length === 0) {
        formContainer.innerHTML = `
            <div class="empty-state">
                <p>Aucun champ à remplir trouvé.</p>
                <p>Utilisez des accolades pour définir des champs, ex: <code>{nom}</code>, <code>{age}</code>.</p>
            </div>
        `;
        formSection.style.display = 'block';
        showNotification('Aucun champ trouvé dans le template', 'warning');
        return;
    }
    
    // Créer les champs du formulaire
    fields.forEach((field, index) => {
        const div = document.createElement('div');
        div.className = 'form-group';
        div.style.animationDelay = `${index * 0.1}s`;
        div.innerHTML = `
            <label for="${field}">${field.charAt(0).toUpperCase() + field.slice(1)}:</label>
            <input type="text" id="${field}" data-field="${field}" placeholder="Saisir ${field}...">
        `;
        
        // Ajouter une animation d'apparition
        div.style.opacity = '0';
        div.style.transform = 'translateY(20px)';
        div.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        
        formContainer.appendChild(div);
        
        // Animer l'apparition
        setTimeout(() => {
            div.style.opacity = '1';
            div.style.transform = 'translateY(0)';
        }, index * 100);
    });
    
    // Afficher la section du formulaire
    formSection.style.display = 'block';
    
    // Scroller vers le formulaire généré
    setTimeout(() => {
        formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, fields.length * 100 + 200);
    
    showNotification(`Formulaire généré avec ${fields.length} champ${fields.length > 1 ? 's' : ''}`, 'success');
});

// =============================================
// Sauvegarde du template
// =============================================
document.getElementById('save-template').addEventListener('click', () => {
    const title = document.getElementById('template-title').value.trim();
    const template = document.getElementById('bbcode-template').value.trim();

    if (!template) {
        showNotification('Le template est vide', 'error');
        document.getElementById('bbcode-template').focus();
        return;
    }
    
    if (!title) {
        showNotification('Veuillez donner un titre à votre template', 'error');
        document.getElementById('template-title').focus();
        return;
    }

    const savedTemplates = JSON.parse(localStorage.getItem('bbcode-templates') || '[]');
    const existingIndex = savedTemplates.findIndex(t => t.title === title);

    if (existingIndex >= 0) {
        if (confirm('Un template avec ce titre existe déjà. Voulez-vous le remplacer ?')) {
            savedTemplates[existingIndex] = { 
                id: savedTemplates[existingIndex].id, 
                title, 
                content: template,
                dateModified: new Date().toISOString()
            };
            showNotification('Template mis à jour avec succès !', 'success');
        } else {
            return;
        }
    } else {
        savedTemplates.push({ 
            id: Date.now(), 
            title, 
            content: template,
            dateCreated: new Date().toISOString(),
            dateModified: new Date().toISOString()
        });
        showNotification('Template sauvegardé avec succès !', 'success');
    }

    localStorage.setItem('bbcode-templates', JSON.stringify(savedTemplates));
    loadSavedTemplates();
    
    // Animation du bouton
    animateElement(document.getElementById('save-template'));
});

// =============================================
// Prévisualisation du BBCode
// =============================================
document.getElementById('preview-bbcode').addEventListener('click', () => {
    const template = document.getElementById('bbcode-template').value;
    const resultSection = document.getElementById('result-section');
    
    if (!template.trim()) {
        showNotification('Veuillez saisir un template BBCode', 'error');
        document.getElementById('bbcode-template').focus();
        return;
    }
    
    // Collecter les données du formulaire
    const formData = {};
    const inputs = document.querySelectorAll('#generated-form input');
    
    if (inputs.length === 0) {
        showNotification('Générez d\'abord le formulaire', 'warning');
        return;
    }
    
    let hasEmptyFields = false;
    inputs.forEach(input => {
        if (!input.value.trim()) {
            hasEmptyFields = true;
            input.style.borderColor = 'rgba(239, 83, 80, 0.6)';
            setTimeout(() => {
                input.style.borderColor = '';
            }, 2000);
        }
        formData[input.dataset.field] = input.value || `{${input.dataset.field}}`;
    });
    
    if (hasEmptyFields) {
        showNotification('Certains champs sont vides, ils seront laissés non remplacés', 'warning');
    }

    // Remplacer les variables dans le template
    let result = template;
    for (const [key, value] of Object.entries(formData)) {
        const regex = new RegExp(`{${key}}`, 'g');
        result = result.replace(regex, value);
    }

    // Afficher le résultat avec animation
    const resultElement = document.getElementById('bbcode-result');
    resultElement.style.opacity = '0';
    resultElement.textContent = result;
    
    // Afficher la section résultat
    resultSection.style.display = 'block';
    
    // Animer l'apparition
    setTimeout(() => {
        resultElement.style.transition = 'opacity 0.4s ease';
        resultElement.style.opacity = '1';
        
        // Scroller vers le résultat
        resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
    
    showNotification('BBCode généré avec succès !', 'success');
    
    // Animation du bouton
    animateElement(document.getElementById('preview-bbcode'));
});

// =============================================
// Copier le BBCode
// =============================================
document.getElementById('copy-bbcode').addEventListener('click', async () => {
    const result = document.getElementById('bbcode-result').textContent;
    
    if (!result.trim()) {
        showNotification('Aucun BBCode à copier. Générez d\'abord une prévisualisation.', 'error');
        return;
    }

    try {
        await navigator.clipboard.writeText(result);
        showNotification('BBCode copié dans le presse-papiers !', 'success');
        
        // Animation du bouton
        const btn = document.getElementById('copy-bbcode');
        const originalText = btn.innerHTML;
        btn.innerHTML = '<span class="btn-icon">✅</span>Copié !';
        btn.style.background = 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)';
        
        setTimeout(() => {
            btn.innerHTML = originalText;
            btn.style.background = '';
        }, 2000);
        
    } catch (err) {
        console.error('Erreur lors de la copie:', err);
        
        // Fallback: sélection manuelle du texte
        const resultElement = document.getElementById('bbcode-result');
        const range = document.createRange();
        range.selectNode(resultElement);
        window.getSelection().removeAllRanges();
        window.getSelection().addRange(range);
        
        showNotification('Texte sélectionné. Utilisez Ctrl+C pour copier.', 'info');
    }
});

// =============================================
// Chargement des templates sauvegardés
// =============================================
function loadSavedTemplates() {
    const container = document.getElementById('saved-templates');
    container.innerHTML = '';
    const savedTemplates = JSON.parse(localStorage.getItem('bbcode-templates') || '[]');

    if (savedTemplates.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <p>Aucun template sauvegardé.</p>
                <p>Créez votre premier template dans l'onglet Éditeur !</p>
            </div>
        `;
        return;
    }

    // Trier les templates par date de modification (plus récent en premier)
    savedTemplates.sort((a, b) => {
        const dateA = new Date(a.dateModified || a.dateCreated || 0);
        const dateB = new Date(b.dateModified || b.dateCreated || 0);
        return dateB - dateA;
    });

    savedTemplates.forEach((template, index) => {
        const div = document.createElement('div');
        div.className = 'saved-item';
        
        // Calculer la date relative
        const date = new Date(template.dateModified || template.dateCreated || Date.now());
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        
        let dateText = '';
        if (diffDays === 1) {
            dateText = 'Aujourd\'hui';
        } else if (diffDays === 2) {
            dateText = 'Hier';
        } else if (diffDays <= 7) {
            dateText = `Il y a ${diffDays - 1} jours`;
        } else {
            dateText = date.toLocaleDateString('fr-FR');
        }
        
        div.innerHTML = `
            <div class="item-header">
                <div>
                    <strong>${template.title}</strong>
                    <div style="font-size: 0.8rem; color: rgba(255,255,255,0.5); margin-top: 4px;">${dateText}</div>
                </div>
                <div class="item-actions">
                    <button class="edit-btn btn" data-id="${template.id}">
                        <span style="margin-right: 4px;">✏️</span>Modifier
                    </button>
                    <button class="delete-btn btn" data-id="${template.id}">
                        <span style="margin-right: 4px;">🗑️</span>Supprimer
                    </button>
                </div>
            </div>
            <div class="template-preview">${template.content.substring(0, 100)}${template.content.length > 100 ? '...' : ''}</div>
        `;
        
        // Animation d'apparition
        div.style.opacity = '0';
        div.style.transform = 'translateY(20px)';
        div.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
        div.style.transitionDelay = `${index * 0.1}s`;
        
        // Événements
        div.querySelector('.edit-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            editTemplate(template.id);
        });
        
        div.querySelector('.delete-btn').addEventListener('click', (e) => {
            e.stopPropagation();
            deleteTemplate(template.id);
        });
        
        // Clic sur l'élément pour charger le template
        div.addEventListener('click', () => {
            loadTemplate(template);
        });
        
        container.appendChild(div);
        
        // Animer l'apparition
        setTimeout(() => {
            div.style.opacity = '1';
            div.style.transform = 'translateY(0)';
        }, 100);
    });
}

// =============================================
// Charger un template
// =============================================
function loadTemplate(template) {
    document.getElementById('bbcode-template').value = template.content;
    document.getElementById('template-title').value = template.title;
    
    // Basculer vers l'onglet éditeur avec animation
    const editorTab = document.querySelector('.tab-button[data-tab="editor"]');
    editorTab.click();
    
    // Effet visuel sur le textarea
    const textarea = document.getElementById('bbcode-template');
    textarea.style.transform = 'scale(1.02)';
    textarea.style.boxShadow = '0 0 0 4px rgba(106, 90, 224, 0.3)';
    
    setTimeout(() => {
        textarea.style.transform = '';
        textarea.style.boxShadow = '';
        textarea.focus();
    }, 600);
    
    showNotification(`Template "${template.title}" chargé`, 'success');
}

// =============================================
// Modifier un template
// =============================================
function editTemplate(id) {
    const savedTemplates = JSON.parse(localStorage.getItem('bbcode-templates') || '[]');
    const template = savedTemplates.find(t => t.id == id);
    
    if (!template) {
        showNotification('Template introuvable', 'error');
        return;
    }

    loadTemplate(template);
}

// =============================================
// Supprimer un template
// =============================================
function deleteTemplate(id) {
    const savedTemplates = JSON.parse(localStorage.getItem('bbcode-templates') || '[]');
    const template = savedTemplates.find(t => t.id == id);
    
    if (!template) {
        showNotification('Template introuvable', 'error');
        return;
    }
    
    // Confirmation avec style personnalisé
    if (!confirm(`Voulez-vous vraiment supprimer le template "${template.title}" ?\n\nCette action est irréversible.`)) {
        return;
    }

    const filteredTemplates = savedTemplates.filter(t => t.id != id);
    localStorage.setItem('bbcode-templates', JSON.stringify(filteredTemplates));
    
    showNotification(`Template "${template.title}" supprimé`, 'success');
    loadSavedTemplates();
}

// =============================================
// Événements clavier pour améliorer l'UX
// =============================================
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + S pour sauvegarder
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (document.querySelector('.tab-button[data-tab="editor"]').classList.contains('active')) {
            document.getElementById('save-template').click();
        }
    }
    
    // Ctrl/Cmd + Enter pour générer le formulaire
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        if (document.activeElement.id === 'bbcode-template') {
            document.getElementById('generate-form').click();
        }
    }
    
    // Échap pour nettoyer les sélections
    if (e.key === 'Escape') {
        window.getSelection().removeAllRanges();
    }
});

// =============================================
// Auto-sauvegarde en draft
// =============================================
let autoSaveTimeout;
const autoSave = () => {
    clearTimeout(autoSaveTimeout);
    autoSaveTimeout = setTimeout(() => {
        const template = document.getElementById('bbcode-template').value;
        const title = document.getElementById('template-title').value;
        
        if (template.trim()) {
            localStorage.setItem('bbcode-draft', JSON.stringify({
                template,
                title,
                timestamp: Date.now()
            }));
        }
    }, 2000);
};

// Événements pour l'auto-sauvegarde
document.getElementById('bbcode-template').addEventListener('input', autoSave);
document.getElementById('template-title').addEventListener('input', autoSave);

// =============================================
// Restaurer le draft au chargement
// =============================================
function restoreDraft() {
    const draft = localStorage.getItem('bbcode-draft');
    if (draft) {
        try {
            const parsed = JSON.parse(draft);
            const age = Date.now() - parsed.timestamp;
            
            // Si le draft a moins de 24h
            if (age < 24 * 60 * 60 * 1000) {
                const templateField = document.getElementById('bbcode-template');
                const titleField = document.getElementById('template-title');
                
                if (!templateField.value && !titleField.value) {
                    templateField.value = parsed.template || '';
                    titleField.value = parsed.title || '';
                    
                    if (parsed.template || parsed.title) {
                        showNotification('Draft restauré automatiquement', 'info');
                    }
                }
            } else {
                // Supprimer les drafts trop anciens
                localStorage.removeItem('bbcode-draft');
            }
        } catch (e) {
            console.error('Erreur lors de la restauration du draft:', e);
            localStorage.removeItem('bbcode-draft');
        }
    }
}

// =============================================
// Initialisation
// =============================================
document.addEventListener('DOMContentLoaded', () => {
    // Charger les templates sauvegardés
    loadSavedTemplates();
    
    // Restaurer le draft
    setTimeout(restoreDraft, 500);
    
    // Ajouter des tooltips aux boutons
    const tooltips = {
        'generate-form': 'Génère le formulaire à partir du template (Ctrl+Enter)',
        'save-template': 'Sauvegarde le template actuel (Ctrl+S)',
        'preview-bbcode': 'Génère la prévisualisation BBCode',
        'copy-bbcode': 'Copie le BBCode dans le presse-papiers'
    };
    
    Object.entries(tooltips).forEach(([id, text]) => {
        const element = document.getElementById(id);
        if (element) {
            element.setAttribute('title', text);
        }
    });
    
    // Animation d'entrée
    document.querySelector('.container').style.opacity = '0';
    document.querySelector('.container').style.transform = 'translateY(20px)';
    
    setTimeout(() => {
        const container = document.querySelector('.container');
        container.style.transition = 'all 0.6s cubic-bezier(0.4, 0, 0.2, 1)';
        container.style.opacity = '1';
        container.style.transform = 'translateY(0)';
    }, 100);
});