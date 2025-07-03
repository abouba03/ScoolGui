const fs = require('fs');
const path = require('path');

function findDynamicRoutes(dir, routes = []) {
  if (!fs.existsSync(dir)) {
    console.log(`Directory ${dir} does not exist`);
    return routes;
  }

  const files = fs.readdirSync(dir);
  
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      if (file.startsWith('[') && file.endsWith(']')) {
        const paramName = file.slice(1, -1);
        const relativePath = path.relative('app', fullPath);
        routes.push({ path: relativePath, param: paramName, fullPath });
      }
      findDynamicRoutes(fullPath, routes);
    }
  }
  
  return routes;
}

const dynamicRoutes = findDynamicRoutes('app');
console.log('Routes dynamiques trouvées:');
dynamicRoutes.forEach(route => {
  console.log(`${route.path} -> [${route.param}]`);
});

// Détecter les conflits
const conflicts = {};
dynamicRoutes.forEach(route => {
  const normalizedPath = route.path.replace(/\[.*?\]/g, '[PARAM]');
  if (!conflicts[normalizedPath]) {
    conflicts[normalizedPath] = [];
  }
  conflicts[normalizedPath].push(route);
});

console.log('\nConflits détectés:');
let hasConflicts = false;
Object.entries(conflicts).forEach(([path, routes]) => {
  if (routes.length > 1) {
    const params = routes.map(r => r.param);
    const uniqueParams = [...new Set(params)];
    if (uniqueParams.length > 1) {
      hasConflicts = true;
      console.log(`❌ CONFLIT sur ${path}:`);
      routes.forEach(route => {
        console.log(`   ${route.path} -> [${route.param}]`);
      });
    }
  }
});

if (!hasConflicts) {
  console.log('✅ Aucun conflit détecté!');
}
