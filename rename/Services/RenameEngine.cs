using BatchRename.Models;

namespace BatchRename.Services;

public class RenameEngine
{
    public List<FileItem> ApplyRules(List<FileItem> files, List<RenameRuleBase> rules)
    {
        var sortedRules = rules.Where(r => r.Enabled).OrderBy(r => r.Order).ToList();
        var newFiles = new List<FileItem>();

        for (int i = 0; i < files.Count; i++)
        {
            var file = files[i];
            string newName = file.OriginalName;

            foreach (var rule in sortedRules)
            {
                newName = rule.Apply(newName, file, i);
            }

            var newFile = new FileItem
            {
                OriginalPath = file.OriginalPath,
                OriginalName = file.OriginalName,
                OriginalNameWithoutExt = file.OriginalNameWithoutExt,
                Extension = file.Extension,
                NewName = newName,
                NewPath = Path.Combine(Path.GetDirectoryName(file.OriginalPath)!, newName),
                Size = file.Size,
                ModifiedTime = file.ModifiedTime,
                CreatedTime = file.CreatedTime,
                Index = file.Index,
                Metadata = file.Metadata,
                IsChanged = !string.Equals(file.OriginalName, newName, StringComparison.OrdinalIgnoreCase)
            };

            newFiles.Add(newFile);
        }

        DetectConflicts(newFiles);
        return newFiles;
    }

    private void DetectConflicts(List<FileItem> files)
    {
        var nameGroups = files.GroupBy(f => f.NewName, StringComparer.OrdinalIgnoreCase)
                              .Where(g => g.Count() > 1);

        foreach (var group in nameGroups)
        {
            foreach (var file in group)
            {
                file.HasConflict = true;
            }
        }

        var existingFiles = new HashSet<string>(
            files.Where(f => f.IsChanged)
                 .Select(f => f.NewPath)
                 .Where(p => File.Exists(p) && !string.Equals(p, files.FirstOrDefault(ff => ff.NewPath == p)?.OriginalPath, StringComparison.OrdinalIgnoreCase)),
            StringComparer.OrdinalIgnoreCase
        );

        foreach (var file in files)
        {
            if (existingFiles.Contains(file.NewPath))
            {
                file.HasConflict = true;
            }
        }
    }

    public (bool Success, string ErrorMessage, List<RenameHistoryItem> History) ExecuteRename(List<FileItem> files)
    {
        var history = new List<RenameHistoryItem>();
        var failedItems = new List<string>();

        var renamePlan = files.Where(f => f.IsChanged && !f.HasConflict).ToList();
        var tempNames = new Dictionary<string, string>();

        try
        {
            foreach (var file in renamePlan)
            {
                string tempPath = file.OriginalPath + ".tmp" + Guid.NewGuid().ToString("N");
                File.Move(file.OriginalPath, tempPath);
                tempNames[file.OriginalPath] = tempPath;
            }

            foreach (var file in renamePlan)
            {
                string tempPath = tempNames[file.OriginalPath];
                try
                {
                    File.Move(tempPath, file.NewPath);
                    history.Add(new RenameHistoryItem
                    {
                        OriginalPath = file.OriginalPath,
                        NewPath = file.NewPath,
                        OriginalName = file.OriginalName,
                        NewName = file.NewName,
                        RenameTime = DateTime.Now
                    });
                }
                catch (Exception ex)
                {
                    failedItems.Add($"{file.OriginalName}: {ex.Message}");
                    try
                    {
                        File.Move(tempPath, file.OriginalPath);
                    }
                    catch { }
                }
            }

            if (failedItems.Any())
            {
                return (false, $"部分文件重命名失败:\n{string.Join("\n", failedItems)}", history);
            }

            return (true, string.Empty, history);
        }
        catch (Exception ex)
        {
            return (false, $"重命名失败: {ex.Message}", history);
        }
    }
}
