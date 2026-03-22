using System.ComponentModel.DataAnnotations;

namespace Backend.Models
{
    public class Activity
    {
        public int Id { get; set; }

        [Required]
        [StringLength(100)]
        public string Project { get; set; } = string.Empty;

        [StringLength(100)]
        public string Tool { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string TaskComplexity { get; set; } = "Medium";

        [Required]
        [StringLength(50)]
        public string TaskType { get; set; } = "Task";

        [Required]
        [StringLength(200)]
        public string TaskTitle { get; set; } = string.Empty;

        public string? TaskDescription { get; set; }

        [Required]
        public DateTime StartDate { get; set; }

        public DateTime? EndDate { get; set; }

        [Required]
        [StringLength(100)]
        public string User { get; set; } = string.Empty;

        [Required]
        [StringLength(50)]
        public string Status { get; set; } = "Pending";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
