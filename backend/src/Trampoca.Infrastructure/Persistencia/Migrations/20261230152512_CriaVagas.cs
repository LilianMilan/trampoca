using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trampoca.Infrastructure.Persistencia.Migrations
{
    /// <inheritdoc />
    public partial class CriaVagas : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "vagas",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    empresa = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    cargo = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                    etapa = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                    encaixe = table.Column<int>(type: "integer", nullable: false),
                    analisada_em = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                    posicao = table.Column<int>(type: "integer", nullable: false),
                    linha_do_tempo = table.Column<string>(type: "jsonb", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_vagas", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_vagas_etapa_posicao",
                table: "vagas",
                columns: new[] { "etapa", "posicao" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "vagas");
        }
    }
}
