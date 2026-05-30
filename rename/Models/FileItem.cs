namespace BatchRename.Models;

public class FileItem
{
    public string OriginalPath { get; set; } = string.Empty;
    public string OriginalName { get; set; } = string.Empty;
    public string OriginalNameWithoutExt { get; set; } = string.Empty;
    public string Extension { get; set; } = string.Empty;
    public string NewName { get; set; } = string.Empty;
    public string NewPath { get; set; } = string.Empty;
    public long Size { get; set; }
    public DateTime ModifiedTime { get; set; }
    public DateTime CreatedTime { get; set; }
    public bool IsChanged { get; set; }
    public bool HasConflict { get; set; }
    public int Index { get; set; }
    public Dictionary<string, string>? Metadata { get; set; }
}
