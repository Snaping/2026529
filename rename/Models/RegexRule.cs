using System.Text.RegularExpressions;

namespace BatchRename.Models;

public class RegexRule : RenameRuleBase
{
    public override RuleType RuleType => RuleType.Regex;
    public string Pattern { get; set; } = string.Empty;
    public string Replacement { get; set; } = string.Empty;
    public bool IgnoreCase { get; set; } = false;
    public bool Multiline { get; set; } = false;

    public override string Apply(string input, FileItem fileItem, int fileIndex)
    {
        if (!Enabled || string.IsNullOrEmpty(Pattern)) return input;

        string text = ApplyToExtension ? input : Path.GetFileNameWithoutExtension(input);
        string ext = ApplyToExtension ? string.Empty : Path.GetExtension(input);

        try
        {
            RegexOptions options = RegexOptions.None;
            if (IgnoreCase) options |= RegexOptions.IgnoreCase;
            if (Multiline) options |= RegexOptions.Multiline;

            string result = Regex.Replace(text, Pattern, Replacement, options);
            return result + ext;
        }
        catch
        {
            return input;
        }
    }

    public override string GetDescription()
    {
        return $"正则: /{Pattern}/ → \"{Replacement}\" {(IgnoreCase ? "(忽略大小写)" : "")}";
    }
}
