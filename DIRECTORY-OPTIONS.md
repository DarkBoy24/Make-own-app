# Quick Reference - Output Directory Options

## Choose Where to Create Your App

### 🆕 Option 1: Interactive Folder Picker (PowerShell) ⭐

```bash
node src/cli/index.js create "Your app idea" --select
```

**What happens:** Opens a native Windows folder browser dialog. Click through folders visually and click "Select Folder".

**Perfect for:** When you want to browse and pick the location visually rather than typing paths.

---

### Option 2: Use Default Location

```bash
node src/cli/index.js create "Your app idea"
```

Creates app in: `./generated-apps/app-name/`

---

### Option 3: Specify Custom Directory

```bash
node src/cli/index.js create "Your app idea" --directory ./my-projects
# or shorthand:
node src/cli/index.js create "Your app idea" -d ./my-projects
# or use -o:
node src/cli/index.js create "Your app idea" -o ./my-projects
```

Creates app in: `./my-projects/app-name/`

---

### Option 4: Create in Current Directory

```bash
node src/cli/index.js create "Your app idea" --here
```

Creates app files directly in the current directory ⚠️

---

### Option 5: Absolute Path

```bash
node src/cli/index.js create "Your app idea" -d "C:\Users\YourName\Projects"
```

---

## Custom App Name

```bash
node src/cli/index.js create "todo app" --name my-awesome-todos
```

Creates: `./generated-apps/my-awesome-todos/`

---

## Combined Options

```bash
# Interactive picker + custom name
node src/cli/index.js create "blog app" --select -n my-blog

# Custom directory + custom name
node src/cli/index.js create "blog app" -d ../apps -n my-blog
```

---

## Examples

```bash
# 1. Interactive selection (Easiest!)
node src/cli/index.js create "task manager" --select
# Opens folder picker → Select folder → App created there

# 2. Default location
node src/cli/index.js create "task manager"
# → ./generated-apps/task-manager/

# 3. Specific folder by typing path
node src/cli/index.js create "blog" -d ./projects
# → ./projects/blog/

# 4. With custom name
node src/cli/index.js create "todo app" -n awesome-todos
# → ./generated-apps/awesome-todos/

# 5. Interactive + custom name
node src/cli/index.js create "e-commerce site" --select -n my-shop
# Opens picker → Select folder → Creates my-shop there
```

---

## npm Shortcuts

```bash
# Run demo (no AI needed)
npm run demo

# Check system info
npm run info
```

---

## 💡 Recommended Workflow

**For beginners:** Use `--select` to pick folders visually!

```bash
node src/cli/index.js create "my awesome app" --select
```

**For advanced users:** Type the path directly

```bash
node src/cli/index.js create "my app" -d C:\Projects
```
