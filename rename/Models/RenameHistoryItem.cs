namespace BatchRename.Models;

public class RenameHistoryItem
{
    public string OriginalPath { get; set; } = string.Empty;
    public string NewPath { get; set; } = string.Empty;
    public string OriginalName { get; set; } = string.Empty;
    public string NewName { get; set; } = string.Empty;
    public DateTime RenameTime { get; set; }
}

public class RenameHistory
{
    public string Id { get; set; } = Guid.NewGuid().ToString();
    public string Description { get; set; } = string.Empty;
    public DateTime OperationTime { get; set; } = DateTime.Now;
    public List<RenameHistoryItem> Items { get; set; } = new();
}
