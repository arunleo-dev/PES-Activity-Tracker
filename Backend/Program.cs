using Microsoft.EntityFrameworkCore;
using Backend.Data;
using Backend.Models;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddOpenApi();

// Configure SQL Server
builder.Services.AddDbContext<ActivityDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// Enable CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll",
        policy => policy.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod());
});

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();
app.UseCors("AllowAll");

// CRUD Endpoints
app.MapGet("/api/activities", async (ActivityDbContext db) =>
    await db.Activities.OrderByDescending(a => a.CreatedAt).ToListAsync());

app.MapGet("/api/activities/{id}", async (int id, ActivityDbContext db) =>
    await db.Activities.FindAsync(id) is Activity activity ? Results.Ok(activity) : Results.NotFound());

app.MapPost("/api/activities", async (Activity activity, ActivityDbContext db) =>
{
    activity.CreatedAt = DateTime.UtcNow;
    db.Activities.Add(activity);
    await db.SaveChangesAsync();
    return Results.Created($"/api/activities/{activity.Id}", activity);
});

app.MapDelete("/api/activities/{id}", async (int id, ActivityDbContext db) =>
{
    if (await db.Activities.FindAsync(id) is Activity activity)
    {
        db.Activities.Remove(activity);
        await db.SaveChangesAsync();
        return Results.NoContent();
    }
    return Results.NotFound();
});

// Stats Endpoints for Dashboard
app.MapGet("/api/activities/stats", async (ActivityDbContext db) =>
{
    var all = await db.Activities.ToListAsync();
    
    var employeeOccupancy = all.GroupBy(a => a.User)
        .Select(g => new { User = g.Key, Count = g.Count() });

    var toolWise = all.GroupBy(a => a.Tool)
        .Select(g => new { Tool = g.Key, Count = g.Count() });

    var taskTypeDistribution = all.GroupBy(a => a.TaskType)
        .Select(g => new { Type = g.Key, Count = g.Count(), Percentage = (double)g.Count() / all.Count * 100 });

    return Results.Ok(new {
        EmployeeOccupancy = employeeOccupancy,
        ToolWise = toolWise,
        TaskTypeDistribution = taskTypeDistribution
    });
});

app.Run();
