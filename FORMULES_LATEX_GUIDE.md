# Guide des Formules LaTeX pour ScoolGui

## ✅ Nouveau Système Activé

Votre agent professeur peut maintenant générer des **formules scientifiques complexes** avec LaTeX/KaTeX, exactement comme ChatGPT !

## 📐 Format des Formules

### Pour formules SIMPLES (en HTML)
```html
H<sub>2</sub>O
x<sup>2</sup>
E = mc<sup>2</sup>
```

### Pour formules COMPLEXES (en LaTeX)
```html
<span class="ql-formula" data-value="VOTRE_LATEX_ICI"></span>
```

## 📚 Exemples de Formules LaTeX Supportées

### Fractions
```html
<span class="ql-formula" data-value="\\frac{a}{b}"></span>
<span class="ql-formula" data-value="\\frac{x^2 + 3x + 2}{x - 1}"></span>
```

### Intégrales
```html
<span class="ql-formula" data-value="\\int_{a}^{b} f(x) dx"></span>
<span class="ql-formula" data-value="\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}"></span>
```

### Limites
```html
<span class="ql-formula" data-value="\\lim_{x \\to \\infty} f(x)"></span>
<span class="ql-formula" data-value="\\lim_{n \\to \\infty} \\frac{1}{n} = 0"></span>
```

### Sommes et Produits
```html
<span class="ql-formula" data-value="\\sum_{i=1}^{n} i^2"></span>
<span class="ql-formula" data-value="\\prod_{k=1}^{n} k = n!"></span>
```

### Racines
```html
<span class="ql-formula" data-value="\\sqrt{x^2 + y^2}"></span>
<span class="ql-formula" data-value="\\sqrt[n]{x}"></span>
```

### Systèmes d'équations
```html
<span class="ql-formula" data-value="\\begin{cases} x + y = 5 \\\\ 2x - y = 1 \\end{cases}"></span>
```

### Matrices
```html
<span class="ql-formula" data-value="\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}"></span>
```

### Dérivées
```html
<span class="ql-formula" data-value="\\frac{dy}{dx}"></span>
<span class="ql-formula" data-value="\\frac{d^2y}{dx^2}"></span>
```

### Trigonométrie
```html
<span class="ql-formula" data-value="\\sin(x), \\cos(x), \\tan(x)"></span>
<span class="ql-formula" data-value="\\sin^2(x) + \\cos^2(x) = 1"></span>
```

### Logarithmes
```html
<span class="ql-formula" data-value="\\ln(x), \\log(x)"></span>
```

### Vecteurs
```html
<span class="ql-formula" data-value="\\vec{v} = (x, y, z)"></span>
<span class="ql-formula" data-value="\\overrightarrow{AB}"></span>
```

### Ensembles
```html
<span class="ql-formula" data-value="\\mathbb{R}, \\mathbb{N}, \\mathbb{Z}"></span>
```

## ⚠️ Important pour le JSON

Dans le prompt de l'agent, les backslashes doivent être **doublés** (échappés) pour que le JSON soit valide :

```json
{
  "content": "<span class=\"ql-formula\" data-value=\"\\\\frac{a}{b}\"></span>"
}
```

## 🎓 Exemple de Cours Généré

Quand vous demandez un cours sur **"Les intégrales"**, l'agent va maintenant générer :

```html
<p>L'intégrale permet de calculer l'aire sous une courbe.</p>

<p><strong>Formule générale :</strong></p>
<p><span class="ql-formula" data-value="\\int_{a}^{b} f(x) dx"></span></p>

<p>Cette formule signifie : calculer l'aire sous f(x) entre a et b.</p>

<p><strong>Exemple 1 :</strong></p>
<p><span class="ql-formula" data-value="\\int_{0}^{1} x^2 dx = \\frac{1}{3}"></span></p>

<p><strong>Exemple 2 :</strong></p>
<p><span class="ql-formula" data-value="\\int_{-\\infty}^{+\\infty} e^{-x^2} dx = \\sqrt{\\pi}"></span></p>
```

## 🚀 Comment Tester

1. Allez dans une classe virtuelle
2. Créez un nouveau chapitre
3. Cliquez sur "Créer un cours avec l'IA"
4. Sujet : **"Les intégrales en mathématiques"**
5. Classe : **"12ème SM"**
6. Générez le cours

L'agent va automatiquement générer un cours avec des **formules LaTeX complexes** qui s'afficheront parfaitement dans votre éditeur !

## 📊 Composants Concernés

- ✅ **Editor** (components/editor.tsx) : Supporte KaTeX via Quill
- ✅ **QuillViewer** (components/QuillViewer.tsx) : Rend les formules KaTeX à l'affichage
- ✅ **Agent IA** (app/api/ai/generate-chapter/route.ts) : Génère maintenant des formules LaTeX

## 🎯 Résultat

Vos cours de **Physique, Mathématiques et Chimie** auront maintenant des formules aussi belles que ChatGPT !
