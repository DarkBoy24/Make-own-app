# How to Use the Interactive Folder Picker

## What's New? 🎉

You can now **visually select** where to create your app using a native Windows folder browser!

## How to Use It

Simply add the `--select` flag:

```powershell
node src/cli/index.js create "your app idea" --select
```

### What Happens:

1. **Command Prompt**: You run the command with `--select`
2. **Folder Dialog Opens**: A Windows folder browser appears
3. **Browse & Select**: Navigate to where you want the app created
4. **Click OK**: The folder path is automatically used
5. **App Generation Starts**: Your app is created in the selected location

## Example Usage

```powershell
# Open folder picker and create a blog app
PS> node src/cli/index.js create "Create a blog with posts and comments" --select

🚀 Make My App - Autonomous Generator

📂 Opening folder picker...
[Windows folder dialog opens - you browse and select a folder]
✓ Selected: C:\Users\YourName\MyProjects

⠋ Initializing...
```

## Combine with Other Options

```powershell
# Folder picker + custom app name
node src/cli/index.js create "todo app" --select -n my-tasks

# This opens the picker, you choose location, app is named "my-tasks"
```

## When to Use `--select`

✅ **Use when:**

- You're not sure of the exact path to type
- You want to browse folders visually
- You're trying different locations

❌ **Skip when:**

- You know the exact path already (use `-d` instead)
- Scripting/automation (no GUI available)
- Running in non-interactive environments

## Comparison

```powershell
# Method 1: Type the path (traditional)
node src/cli/index.js create "app" -d C:\Projects\MyApps

# Method 2: Pick visually (new!)
node src/cli/index.js create "app" --select
# → Opens dialog → Click through C:\ > Projects > MyApps > Select Folder
```

Both create the same result, but `--select` is easier if you don't know the full path!

## Demo It Now!

Try it with the demo (no AI needed):

```powershell
npm run demo
```

Then try with actual generation (requires API key):

```powershell
node src/cli/index.js create "simple todo app" --select
```

**Note**: The folder picker only works on Windows with PowerShell. On other systems, use `-d` to specify paths instead.
