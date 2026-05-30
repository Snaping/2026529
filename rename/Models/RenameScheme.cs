namespace BatchRename.Models;

public class RenameScheme
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime CreatedTime { get; set; } = DateTime.Now;
    public DateTime ModifiedTime { get; set; } = DateTime.Now;
    public List<RenameRuleBase> Rules { get; set; } = new();
}
