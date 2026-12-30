using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Trampoca.Infrastructure.Persistencia.Migrations
{
    /// <inheritdoc />
    public partial class AdicionaUsuarios : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Até aqui as vagas não tinham conta. Só existiam dados de teste locais,
            // então elas saem: a coluna nova não pode ficar vazia.
            migrationBuilder.Sql("DELETE FROM vagas;");

            migrationBuilder.DropIndex(
                name: "ix_vagas_etapa_posicao",
                table: "vagas");

            migrationBuilder.AddColumn<Guid>(
                name: "usuario_id",
                table: "vagas",
                type: "uuid",
                nullable: false);

            migrationBuilder.CreateTable(
                name: "usuarios",
                columns: table => new
                {
                    id = table.Column<Guid>(type: "uuid", nullable: false),
                    nome = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                    email = table.Column<string>(type: "character varying(254)", maxLength: 254, nullable: false),
                    senha_hash = table.Column<string>(type: "text", nullable: false),
                    criado_em = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("pk_usuarios", x => x.id);
                });

            migrationBuilder.CreateIndex(
                name: "ix_vagas_usuario_id_etapa_posicao",
                table: "vagas",
                columns: new[] { "usuario_id", "etapa", "posicao" });

            migrationBuilder.CreateIndex(
                name: "ix_usuarios_email",
                table: "usuarios",
                column: "email",
                unique: true);

            migrationBuilder.AddForeignKey(
                name: "fk_vagas_usuarios_usuario_id",
                table: "vagas",
                column: "usuario_id",
                principalTable: "usuarios",
                principalColumn: "id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "fk_vagas_usuarios_usuario_id",
                table: "vagas");

            migrationBuilder.DropTable(
                name: "usuarios");

            migrationBuilder.DropIndex(
                name: "ix_vagas_usuario_id_etapa_posicao",
                table: "vagas");

            migrationBuilder.DropColumn(
                name: "usuario_id",
                table: "vagas");

            migrationBuilder.CreateIndex(
                name: "ix_vagas_etapa_posicao",
                table: "vagas",
                columns: new[] { "etapa", "posicao" });
        }
    }
}
