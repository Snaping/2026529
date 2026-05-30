namespace BatchRename.Models;

public class ReplaceRule : RenameRuleBase
{
    public override RuleType RuleType => RuleType.Replace;
    public string FindText { get; set; } = string.Empty;
    public string ReplaceText { get; set; } = string.Empty;
    public bool IgnoreCase { get; set; } = false;
    public bool UseFullName { get; set; } = false;

    public override string Apply(string input, FileItem fileItem, int fileIndex)
    {
        if (!Enabled || string.IsNullOrEmpty(FindText)) return input;

        string text = UseFullName ? input : Path.GetFileNameWithoutExtension(input);
        string ext = UseFullName ? string.Empty : Path.GetExtension(input);

        StringComparison comparison = IgnoreCase ? StringComparison.OrdinalIgnoreCase : StringComparison.Ordinal;
        string result = text.Replace(FindText, ReplaceText, comparison);

        return result + ext;
    }

    public override string GetDescription()
    {
        return $"替换: \"{FindText}\" → \"{ReplaceText}\" {(IgnoreCase ? "(忽略大小写)" : "")}";
    }
}
