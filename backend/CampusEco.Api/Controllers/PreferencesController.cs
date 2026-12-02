using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Mvc;
using MySqlConnector;

namespace CampusEco.Api.Controllers;

[ApiController]
[Route("api/preferences")]
public class PreferencesController : ControllerBase
{
    private readonly string _connectionString;
    private readonly IWebHostEnvironment _environment;

    private const int DemoRecipientId = 1;

    public PreferencesController(
        IConfiguration configuration,
        IWebHostEnvironment environment)
    {
        _connectionString = configuration.GetConnectionString("CampusEco")
            ?? throw new InvalidOperationException(
                "Missing CampusEco connection string.");

        _environment = environment;
    }

    [HttpGet]
    public async Task<IActionResult> GetPreferences(
        CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        const string sql = """
            SELECT
                b.building_name,
                p.delivery_location,
                p.notify_transit,
                p.notify_delivered
            FROM DeliveryPreferences p
            JOIN Buildings b ON b.building_id = p.building_id
            WHERE p.user_id = @userId;
            """;

        await using var connection = new MySqlConnection(_connectionString);
        await connection.OpenAsync(cancellationToken);

        await using var command = new MySqlCommand(sql, connection);
        command.Parameters.AddWithValue("@userId", DemoRecipientId);

        await using var reader =
            await command.ExecuteReaderAsync(cancellationToken);

        if (!await reader.ReadAsync(cancellationToken))
        {
            return Ok(new
            {
                building = "",
                location = "locker",
                notifyTransit = false,
                notifyDelivered = false
            });
        }

        return Ok(new
        {
            building = reader.GetString(0),
            location = reader.GetString(1),
            notifyTransit = reader.GetBoolean(2),
            notifyDelivered = reader.GetBoolean(3)
        });
    }

    [HttpPut]
    public async Task<IActionResult> SavePreferences(
        [FromBody] SavePreferencesRequest request,
        CancellationToken cancellationToken)
    {
        if (!_environment.IsDevelopment())
            return NotFound();

        await using var connection = new MySqlConnection(_connectionString);
        await connection.OpenAsync(cancellationToken);

        const string buildingSql = """
            SELECT building_id
            FROM Buildings
            WHERE building_name = @building;
            """;

        await using var buildingCommand =
            new MySqlCommand(buildingSql, connection);

        buildingCommand.Parameters.AddWithValue("@building", request.Building);

        var buildingId =
            await buildingCommand.ExecuteScalarAsync(cancellationToken);

        if (buildingId is null)
        {
            return BadRequest(new
            {
                message = "Choose an existing building."
            });
        }

        const string saveSql = """
            INSERT INTO DeliveryPreferences (
                user_id,
                building_id,
                delivery_location,
                notify_transit,
                notify_delivered
            )
            VALUES (
                @userId,
                @buildingId,
                @location,
                @transit,
                @delivered
            )
            ON DUPLICATE KEY UPDATE
                building_id = @buildingId,
                delivery_location = @location,
                notify_transit = @transit,
                notify_delivered = @delivered;
            """;

        await using var saveCommand = new MySqlCommand(saveSql, connection);

        saveCommand.Parameters.AddWithValue("@userId", DemoRecipientId);
        saveCommand.Parameters.AddWithValue("@buildingId", buildingId);
        saveCommand.Parameters.AddWithValue("@location", request.Location);
        saveCommand.Parameters.AddWithValue("@transit", request.NotifyTransit);
        saveCommand.Parameters.AddWithValue("@delivered", request.NotifyDelivered);

        await saveCommand.ExecuteNonQueryAsync(cancellationToken);

        return NoContent();
    }
}

public record SavePreferencesRequest(
    [Required, StringLength(100)] string Building,
    [Required, RegularExpression("^(room|locker)$")] string Location,
    bool NotifyTransit,
    bool NotifyDelivered);